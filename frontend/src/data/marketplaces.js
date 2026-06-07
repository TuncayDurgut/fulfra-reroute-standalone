/**
 * Marketplace connection mock data
 */
export const marketplaces = [
  {
    id: 'bilbee',
    name: 'Bilbee',
    logo: '📦',
    description: 'Bilbee Marktplatz-Integration für automatischen Retourenimport.',
    status: 'disconnected',
    fields: [
      { key: 'api_key', label: 'API-Schlüssel', type: 'password' },
      { key: 'store_id', label: 'Shop-ID', type: 'text' },
    ],
    lastSync: null,
  },
  {
    id: 'shopify',
    name: 'Shopify',
    logo: '🛍️',
    description: 'Shopify-Shop verbinden für Bestell- und Retourendaten.',
    status: 'disconnected',
    fields: [
      { key: 'api_key', label: 'API-Schlüssel', type: 'password' },
      { key: 'api_secret', label: 'API-Secret', type: 'password' },
      { key: 'store_url', label: 'Shop-URL', type: 'text', placeholder: 'mein-shop.myshopify.com' },
    ],
    lastSync: null,
  },
  {
    id: 'amazon',
    name: 'Amazon',
    logo: '📦',
    description: 'Amazon Seller Central Anbindung für FBA/FBM Retouren.',
    status: 'disconnected',
    fields: [
      { key: 'seller_id', label: 'Verkäufer-ID', type: 'text' },
      { key: 'mws_auth_token', label: 'MWS Auth Token', type: 'password' },
      { key: 'marketplace_id', label: 'Marktplatz-ID', type: 'text', placeholder: 'A1PA6795UKMFR9' },
    ],
    lastSync: null,
  },
  {
    id: 'ebay',
    name: 'eBay',
    logo: '🏷️',
    description: 'eBay-Konto verbinden für Retourenmanagement.',
    status: 'disconnected',
    fields: [
      { key: 'app_id', label: 'App-ID', type: 'text' },
      { key: 'cert_id', label: 'Cert-ID', type: 'password' },
      { key: 'dev_id', label: 'Dev-ID', type: 'text' },
    ],
    lastSync: null,
  },
  {
    id: 'etsy',
    name: 'Etsy',
    logo: '🎨',
    description: 'Etsy-Shop Integration für handgemachte Produkte.',
    status: 'disconnected',
    fields: [
      { key: 'api_key', label: 'API-Schlüssel', type: 'password' },
      { key: 'shop_id', label: 'Shop-ID', type: 'text' },
    ],
    lastSync: null,
  },
];

export default marketplaces;
