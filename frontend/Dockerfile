# ──────────────────────────────────────────────
# Fulfra Frontend — Production Dockerfile
# Node 20 (build) → Nginx (serve)
# Railway-compatible with dynamic PORT
# ──────────────────────────────────────────────

# ── Stage 1: Build ──
FROM node:20-alpine AS builder

WORKDIR /app

# Dependencies layer (cached)
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Build arguments → Vite environment variables
ARG VITE_API_BASE_URL
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_SUPABASE_URL=$VITE_SUPABASE_URL \
    VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

# Copy source and build
COPY . .
RUN npm run build

# ── Stage 2: Serve with Nginx ──
FROM nginx:1.27-alpine AS production

# Remove default nginx config
RUN rm -f /etc/nginx/conf.d/default.conf

# Copy nginx config as template
COPY nginx.conf /etc/nginx/nginx.conf.template

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom entrypoint: only substitutes $PORT, preserves nginx vars ($uri etc.)
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Railway sets PORT dynamically, default to 3000
ENV PORT=3000

EXPOSE 3000

ENTRYPOINT ["/docker-entrypoint.sh"]
