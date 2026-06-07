-- =====================================================================
-- FULFRA RETURNS / REROUTE MODULE — PIECE 1: FOUNDATION
-- =====================================================================
BEGIN;

-- =====================================================================
-- 1. ENUM TYPES
-- =====================================================================
DO $$ BEGIN
  CREATE TYPE return_status AS ENUM (
    'requested','approved','rejected','in_transit','received',
    'inspected','resolved','cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE return_handling_type AS ENUM (
    'return_to_sender','reroute','dispose','donate','recycle'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE return_resolution AS ENUM (
    'refund','exchange','store_credit','repair','none'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE return_item_grade AS ENUM (
    'A','B','C','D','F'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =====================================================================
-- 2. TABLES
-- =====================================================================

-- 2a. subscription_plans
CREATE TABLE IF NOT EXISTS subscription_plans (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code          text UNIQUE NOT NULL,
  name          text NOT NULL,
  monthly_price_eur numeric(10,2) NOT NULL DEFAULT 0,
  annual_price_eur  numeric(10,2),
  included_returns_per_month integer NOT NULL DEFAULT 0,
  extra_return_price_eur numeric(10,2) DEFAULT 0,
  features      jsonb DEFAULT '[]'::jsonb,
  display_order integer NOT NULL DEFAULT 0,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- 2b. customer_subscriptions
CREATE TABLE IF NOT EXISTS customer_subscriptions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan_id         uuid NOT NULL REFERENCES subscription_plans(id),
  status          text NOT NULL DEFAULT 'active',
  current_period_start timestamptz,
  current_period_end   timestamptz,
  returns_used    integer NOT NULL DEFAULT 0,
  stripe_subscription_id text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- 2c. marketplace_connections
CREATE TABLE IF NOT EXISTS marketplace_connections (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  platform        text NOT NULL,
  shop_name       text,
  api_key         text,
  api_secret      text,
  access_token    text,
  refresh_token   text,
  is_active       boolean NOT NULL DEFAULT true,
  last_sync_at    timestamptz,
  settings        jsonb DEFAULT '{}'::jsonb,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- 2d. returns
CREATE TABLE IF NOT EXISTS returns (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  order_id        text,
  marketplace     text,
  marketplace_order_id text,
  status          return_status NOT NULL DEFAULT 'requested',
  handling_type   return_handling_type DEFAULT 'return_to_sender',
  resolution      return_resolution DEFAULT 'none',
  reason          text,
  customer_name   text,
  customer_email  text,
  tracking_number text,
  carrier         text,
  reroute_address jsonb,
  notes           text,
  internal_notes  text,
  metadata        jsonb DEFAULT '{}'::jsonb,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- 2e. return_items
CREATE TABLE IF NOT EXISTS return_items (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  return_id       uuid NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
  sku             text,
  product_name    text NOT NULL,
  quantity        integer NOT NULL DEFAULT 1,
  reason          text,
  condition_grade return_item_grade,
  inspection_notes text,
  refund_amount   numeric(10,2),
  currency        text DEFAULT 'EUR',
  metadata        jsonb DEFAULT '{}'::jsonb,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- 2f. return_events
CREATE TABLE IF NOT EXISTS return_events (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  return_id       uuid NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
  event_type      text NOT NULL,
  description     text,
  actor_id        uuid REFERENCES profiles(id),
  metadata        jsonb DEFAULT '{}'::jsonb,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- 2g. return_rules
CREATE TABLE IF NOT EXISTS return_rules (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name            text NOT NULL,
  description     text,
  conditions      jsonb NOT NULL DEFAULT '[]'::jsonb,
  actions         jsonb NOT NULL DEFAULT '[]'::jsonb,
  priority        integer NOT NULL DEFAULT 0,
  is_active       boolean NOT NULL DEFAULT true,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- 2h. return_attachments
CREATE TABLE IF NOT EXISTS return_attachments (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  return_id       uuid NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
  file_name       text NOT NULL,
  file_path       text NOT NULL,
  file_size       integer,
  mime_type       text,
  uploaded_by     uuid REFERENCES profiles(id),
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- 3. INDEXES
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_returns_profile_id ON returns(profile_id);
CREATE INDEX IF NOT EXISTS idx_returns_status ON returns(status);
CREATE INDEX IF NOT EXISTS idx_returns_created_at ON returns(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_return_items_return_id ON return_items(return_id);
CREATE INDEX IF NOT EXISTS idx_return_events_return_id ON return_events(return_id);
CREATE INDEX IF NOT EXISTS idx_return_rules_profile_id ON return_rules(profile_id);
CREATE INDEX IF NOT EXISTS idx_return_attachments_return_id ON return_attachments(return_id);
CREATE INDEX IF NOT EXISTS idx_customer_subscriptions_profile_id ON customer_subscriptions(profile_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_connections_profile_id ON marketplace_connections(profile_id);

-- =====================================================================
-- 4. ROW LEVEL SECURITY
-- =====================================================================
ALTER TABLE returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_connections ENABLE ROW LEVEL SECURITY;

-- RLS Policies: subscription_plans readable by all authenticated
DO $$ BEGIN
  CREATE POLICY "subscription_plans_select" ON subscription_plans
  FOR SELECT TO authenticated USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- RLS Policies: users see own data
DO $$ BEGIN
  CREATE POLICY "returns_select_own" ON returns
  FOR SELECT TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "returns_insert_own" ON returns
  FOR INSERT TO authenticated WITH CHECK (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "returns_update_own" ON returns
  FOR UPDATE TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "return_items_select_own" ON return_items
  FOR SELECT TO authenticated
  USING (return_id IN (SELECT id FROM returns WHERE profile_id = auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "return_items_insert_own" ON return_items
  FOR INSERT TO authenticated
  WITH CHECK (return_id IN (SELECT id FROM returns WHERE profile_id = auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "return_events_select_own" ON return_events
  FOR SELECT TO authenticated
  USING (return_id IN (SELECT id FROM returns WHERE profile_id = auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "return_events_insert_own" ON return_events
  FOR INSERT TO authenticated
  WITH CHECK (return_id IN (SELECT id FROM returns WHERE profile_id = auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "return_rules_select_own" ON return_rules
  FOR SELECT TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "return_rules_insert_own" ON return_rules
  FOR INSERT TO authenticated WITH CHECK (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "return_rules_update_own" ON return_rules
  FOR UPDATE TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "return_rules_delete_own" ON return_rules
  FOR DELETE TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "return_attachments_select_own" ON return_attachments
  FOR SELECT TO authenticated
  USING (return_id IN (SELECT id FROM returns WHERE profile_id = auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "return_attachments_insert_own" ON return_attachments
  FOR INSERT TO authenticated
  WITH CHECK (return_id IN (SELECT id FROM returns WHERE profile_id = auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "customer_subscriptions_select_own" ON customer_subscriptions
  FOR SELECT TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "customer_subscriptions_insert_own" ON customer_subscriptions
  FOR INSERT TO authenticated WITH CHECK (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "marketplace_connections_select_own" ON marketplace_connections
  FOR SELECT TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "marketplace_connections_insert_own" ON marketplace_connections
  FOR INSERT TO authenticated WITH CHECK (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "marketplace_connections_update_own" ON marketplace_connections
  FOR UPDATE TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE POLICY "marketplace_connections_delete_own" ON marketplace_connections
  FOR DELETE TO authenticated USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =====================================================================
-- 5. SEED DATA — Subscription Plans
-- =====================================================================
INSERT INTO subscription_plans (code, name, monthly_price_eur, annual_price_eur, included_returns_per_month, extra_return_price_eur, display_order, features)
VALUES
  ('starter', 'Starter', 0, 0, 5, 2.50, 1,
   '["Up to 5 returns/month","Basic analytics","Email support"]'::jsonb),
  ('growth', 'Growth', 29.99, 299.90, 50, 1.50, 2,
   '["Up to 50 returns/month","Advanced analytics","Priority support","Marketplace integrations"]'::jsonb),
  ('scale', 'Scale', 79.99, 799.90, 200, 0.99, 3,
   '["Up to 200 returns/month","Full analytics suite","Dedicated support","All integrations","Custom rules"]'::jsonb),
  ('enterprise', 'Enterprise', 199.99, 1999.90, 999999, 0, 4,
   '["Unlimited returns","Enterprise analytics","24/7 support","All integrations","Custom rules","SLA guarantee","API access"]'::jsonb)
ON CONFLICT (code) DO NOTHING;

-- =====================================================================
-- 6. STORAGE BUCKET for return attachments
-- =====================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('return-attachments', 'return-attachments', false, 5242880)
ON CONFLICT (id) DO NOTHING;

-- =====================================================================
-- 7. UPDATED_AT TRIGGER FUNCTION
-- =====================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
DO $$ BEGIN
  CREATE TRIGGER set_updated_at BEFORE UPDATE ON returns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER set_updated_at BEFORE UPDATE ON return_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER set_updated_at BEFORE UPDATE ON return_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER set_updated_at BEFORE UPDATE ON subscription_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER set_updated_at BEFORE UPDATE ON customer_subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER set_updated_at BEFORE UPDATE ON marketplace_connections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER set_updated_at BEFORE UPDATE ON return_attachments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

COMMIT;
