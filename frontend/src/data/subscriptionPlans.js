/**
 * Subscription plans data
 */
export const subscriptionPlans = [
  {
    id: 'starter',
    name: 'Starter',
    price: 149,
    currency: '€',
    period: 'Monat',
    returnLimit: 75,
    features: [
      'Bis zu 75 Retouren/Monat',
      'E-Mail-Support',
      'Basis-Dashboard',
      '1 Marketplace-Anbindung',
      'Standard-Berichte',
    ],
    popular: false,
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 449,
    currency: '€',
    period: 'Monat',
    returnLimit: 400,
    features: [
      'Bis zu 400 Retouren/Monat',
      'Prioritäts-Support',
      'Erweitertes Dashboard',
      '3 Marketplace-Anbindungen',
      'Erweiterte Berichte & Analytics',
      'DATEV-Export',
    ],
    popular: true,
  },
  {
    id: 'scale',
    name: 'Scale',
    price: 1199,
    currency: '€',
    period: 'Monat',
    returnLimit: 1500,
    features: [
      'Bis zu 1.500 Retouren/Monat',
      'Dedizierter Account Manager',
      'Vollständiges Dashboard',
      'Unbegrenzte Marketplace-Anbindungen',
      'Benutzerdefinierte Berichte',
      'DATEV + Lexware Integration',
      'API-Zugang',
    ],
    popular: false,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: null,
    currency: '€',
    period: 'Monat',
    returnLimit: null,
    features: [
      'Unbegrenzte Retouren',
      '24/7 Premium-Support',
      'Maßgeschneiderte Lösung',
      'Alle Integrationen',
      'SLA-Garantie',
      'On-Premise Option',
      'Dediziertes Team',
    ],
    popular: false,
  },
];

export const mockUsageData = {
  currentPlan: 'starter',
  currentMonth: {
    used: 52,
    limit: 75,
    overage: 0,
    overageRate: 3.50,
  },
  history: [
    { month: 'Dez 2025', used: 45, limit: 75 },
    { month: 'Jan 2026', used: 62, limit: 75 },
    { month: 'Feb 2026', used: 71, limit: 75 },
    { month: 'Mär 2026', used: 58, limit: 75 },
    { month: 'Apr 2026', used: 67, limit: 75 },
    { month: 'Mai 2026', used: 52, limit: 75 },
  ],
};

export const mockInvoices = [
  { id: 'INV-2026-001', date: '2026-01-01', amount: 149.00, status: 'paid', plan: 'Starter', pdf: '#' },
  { id: 'INV-2026-002', date: '2026-02-01', amount: 149.00, status: 'paid', plan: 'Starter', pdf: '#' },
  { id: 'INV-2026-003', date: '2026-03-01', amount: 149.00, status: 'paid', plan: 'Starter', pdf: '#' },
  { id: 'INV-2026-004', date: '2026-04-01', amount: 149.00, status: 'paid', plan: 'Starter', pdf: '#' },
  { id: 'INV-2026-005', date: '2026-05-01', amount: 149.00, status: 'pending', plan: 'Starter', pdf: '#' },
];

export const mockBankTransactions = [
  { id: 'BT-001', date: '2026-05-02', description: 'Retoure #R-2026-0412 - Erstattung', amount: -24.99, matched: true, matchedTo: 'R-2026-0412' },
  { id: 'BT-002', date: '2026-05-03', description: 'Retoure #R-2026-0415 - Erstattung', amount: -89.50, matched: true, matchedTo: 'R-2026-0415' },
  { id: 'BT-003', date: '2026-05-05', description: 'Eingang Marketplace Shopify', amount: 1250.00, matched: false, matchedTo: null },
  { id: 'BT-004', date: '2026-05-07', description: 'Retoure #R-2026-0418 - Teilerstattung', amount: -15.00, matched: false, matchedTo: null },
  { id: 'BT-005', date: '2026-05-10', description: 'Amazon Auszahlung', amount: 3420.00, matched: true, matchedTo: 'Amazon-Batch-05' },
];

export default subscriptionPlans;
