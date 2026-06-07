/**
 * Dummy orders for the return wizard (demo/testing)
 * In production, these would come from the shipments/orders API
 */
export const DUMMY_ORDERS = [
  {
    id: 'ORD-2026-001',
    date: '2026-04-28',
    marketplace: 'Amazon',
    total: 89.99,
    status: 'delivered',
    items: [
      { id: 'item-1', name: 'Bluetooth Kopfhörer Pro X', sku: 'BT-KH-001', quantity: 1, price: 49.99, image: null },
      { id: 'item-2', name: 'USB-C Ladekabel 2m', sku: 'USB-C-2M', quantity: 2, price: 9.99, image: null },
      { id: 'item-3', name: 'Handyhülle iPhone 15', sku: 'HC-IP15-BK', quantity: 1, price: 19.99, image: null },
    ],
  },
  {
    id: 'ORD-2026-002',
    date: '2026-05-02',
    marketplace: 'eBay',
    total: 149.50,
    status: 'delivered',
    items: [
      { id: 'item-4', name: 'Mechanische Tastatur RGB', sku: 'MK-RGB-DE', quantity: 1, price: 79.50, image: null },
      { id: 'item-5', name: 'Gaming Mauspad XXL', sku: 'MP-XXL-01', quantity: 1, price: 24.99, image: null },
      { id: 'item-6', name: 'Webcam 1080p', sku: 'WC-1080-HD', quantity: 1, price: 45.00, image: null },
    ],
  },
  {
    id: 'ORD-2026-003',
    date: '2026-05-08',
    marketplace: 'Shopify',
    total: 234.00,
    status: 'delivered',
    items: [
      { id: 'item-7', name: 'Wireless Lautsprecher Mini', sku: 'WL-MINI-BL', quantity: 2, price: 39.00, image: null },
      { id: 'item-8', name: 'Smartwatch Band Silikon', sku: 'SW-BAND-S', quantity: 3, price: 12.00, image: null },
      { id: 'item-9', name: 'Powerbank 20000mAh', sku: 'PB-20K-BK', quantity: 1, price: 45.00, image: null },
      { id: 'item-10', name: 'Tablet Ständer Aluminium', sku: 'TS-ALU-SL', quantity: 1, price: 35.00, image: null },
    ],
  },
];

export const DUMMY_RETURNS = [
  {
    id: 'ret-001',
    return_number: 'RR-2026-A1B2C3',
    status: 'pending',
    original_order_id: 'ORD-2026-001',
    marketplace_source: 'Amazon',
    customer_notes: 'Kopfhörer funktionieren nicht richtig',
    created_at: '2026-05-10T14:30:00Z',
    updated_at: '2026-05-10T14:30:00Z',
    items: [
      { product_name: 'Bluetooth Kopfhörer Pro X', product_sku: 'BT-KH-001', quantity: 1, reason: 'defective', condition: 'B', reason_detail: 'Linker Kanal hat Störgeräusche' },
    ],
    timeline: [
      { status: 'pending', actor_type: 'user', notes: 'Retoure erstellt', created_at: '2026-05-10T14:30:00Z' },
    ],
  },
  {
    id: 'ret-002',
    return_number: 'RR-2026-D4E5F6',
    status: 'approved',
    original_order_id: 'ORD-2026-002',
    marketplace_source: 'eBay',
    customer_notes: 'Falsches Layout bestellt',
    created_at: '2026-05-08T09:15:00Z',
    updated_at: '2026-05-09T11:00:00Z',
    items: [
      { product_name: 'Mechanische Tastatur RGB', product_sku: 'MK-RGB-DE', quantity: 1, reason: 'wrong_item', condition: 'A', reason_detail: 'US-Layout statt DE-Layout erhalten' },
    ],
    timeline: [
      { status: 'pending', actor_type: 'user', notes: 'Retoure erstellt', created_at: '2026-05-08T09:15:00Z' },
      { status: 'approved', actor_type: 'admin', notes: 'Genehmigt - Umtausch', created_at: '2026-05-09T11:00:00Z' },
    ],
  },
  {
    id: 'ret-003',
    return_number: 'RR-2026-G7H8I9',
    status: 'in_transit',
    original_order_id: 'ORD-2026-003',
    marketplace_source: 'Shopify',
    customer_notes: '',
    created_at: '2026-05-05T16:45:00Z',
    updated_at: '2026-05-11T08:20:00Z',
    items: [
      { product_name: 'Wireless Lautsprecher Mini', product_sku: 'WL-MINI-BL', quantity: 1, reason: 'damaged_in_transit', condition: 'D', reason_detail: 'Gehäuse gebrochen bei Lieferung' },
      { product_name: 'Powerbank 20000mAh', product_sku: 'PB-20K-BK', quantity: 1, reason: 'not_as_described', condition: 'A', reason_detail: 'Kapazität stimmt nicht' },
    ],
    timeline: [
      { status: 'pending', actor_type: 'user', notes: 'Retoure erstellt', created_at: '2026-05-05T16:45:00Z' },
      { status: 'approved', actor_type: 'admin', notes: 'Genehmigt', created_at: '2026-05-06T10:00:00Z' },
      { status: 'label_generated', actor_type: 'system', notes: 'Versandlabel erstellt', created_at: '2026-05-07T09:00:00Z' },
      { status: 'in_transit', actor_type: 'system', notes: 'Paket unterwegs', created_at: '2026-05-11T08:20:00Z' },
    ],
  },
  {
    id: 'ret-004',
    return_number: 'RR-2026-J1K2L3',
    status: 'completed',
    original_order_id: 'ORD-2026-001',
    marketplace_source: 'Amazon',
    customer_notes: 'Passt nicht',
    refund_amount: 19.99,
    created_at: '2026-04-30T12:00:00Z',
    updated_at: '2026-05-07T15:30:00Z',
    items: [
      { product_name: 'Handyhülle iPhone 15', product_sku: 'HC-IP15-BK', quantity: 1, reason: 'size_fit', condition: 'A', reason_detail: 'Passt nicht auf mein Modell' },
    ],
    timeline: [
      { status: 'pending', actor_type: 'user', notes: 'Retoure erstellt', created_at: '2026-04-30T12:00:00Z' },
      { status: 'approved', actor_type: 'admin', notes: 'Genehmigt', created_at: '2026-05-01T09:00:00Z' },
      { status: 'label_generated', actor_type: 'system', notes: 'Label erstellt', created_at: '2026-05-01T09:05:00Z' },
      { status: 'in_transit', actor_type: 'system', notes: 'Unterwegs', created_at: '2026-05-03T14:00:00Z' },
      { status: 'received', actor_type: 'system', notes: 'Empfangen', created_at: '2026-05-05T10:00:00Z' },
      { status: 'inspecting', actor_type: 'admin', notes: 'Prüfung gestartet', created_at: '2026-05-06T11:00:00Z' },
      { status: 'completed', actor_type: 'admin', notes: 'Erstattung: 19,99€', created_at: '2026-05-07T15:30:00Z' },
    ],
  },
  {
    id: 'ret-005',
    return_number: 'RR-2026-M4N5O6',
    status: 'rejected',
    original_order_id: 'ORD-2026-002',
    marketplace_source: 'eBay',
    customer_notes: 'Möchte zurückgeben',
    created_at: '2026-05-01T08:00:00Z',
    updated_at: '2026-05-02T14:00:00Z',
    items: [
      { product_name: 'Gaming Mauspad XXL', product_sku: 'MP-XXL-01', quantity: 1, reason: 'changed_mind', condition: 'C', reason_detail: 'Doch nicht benötigt' },
    ],
    timeline: [
      { status: 'pending', actor_type: 'user', notes: 'Retoure erstellt', created_at: '2026-05-01T08:00:00Z' },
      { status: 'rejected', actor_type: 'admin', notes: 'Rückgabefrist überschritten', created_at: '2026-05-02T14:00:00Z' },
    ],
  },
];
