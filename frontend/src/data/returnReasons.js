/**
 * Return Reasons & Conditions - Static data for the wizard
 * Matches the Supabase seed data from reroute_theme_and_reasons.md
 */

export const RETURN_CATEGORIES = [
  { code: 'NEW', name: 'Neu / Unbenutzt', defaultGrade: 'A' },
  { code: 'USED', name: 'Gebraucht', defaultGrade: 'B' },
  { code: 'SOILED', name: 'Verschmutzung', defaultGrade: 'C' },
  { code: 'DAMAGED', name: 'Beschädigung', defaultGrade: 'D' },
];

export const RETURN_REASONS = [
  // NEW
  { code: 'NEW', category: 'NEW', name: 'Neu', description: 'Originalverpackt, ungeöffnet', suggestedGrade: 'A' },
  { code: 'LIKE_NEW', category: 'NEW', name: 'Neu-ähnlich', description: 'Geöffnet aber unbenutzt, alle Teile vorhanden', suggestedGrade: 'A' },
  { code: 'PACKAGING_DAMAGED', category: 'NEW', name: 'Verpackung beschädigt', description: 'Produkt neu, aber Verpackung beschädigt', suggestedGrade: 'B' },
  // USED
  { code: 'LIGHTLY_USED', category: 'USED', name: 'Leicht gebraucht', description: 'Minimale Gebrauchsspuren', suggestedGrade: 'B' },
  { code: 'USED', category: 'USED', name: 'Gebraucht', description: 'Deutliche Gebrauchsspuren, funktionsfähig', suggestedGrade: 'C' },
  { code: 'HEAVILY_USED', category: 'USED', name: 'Stark gebraucht', description: 'Starke Gebrauchsspuren, eingeschränkte Funktionalität möglich', suggestedGrade: 'D' },
  // SOILED
  { code: 'DUSTY', category: 'SOILED', name: 'Staubig', description: 'Leichte Staubablagerungen', suggestedGrade: 'B' },
  { code: 'LIGHT_STAINS', category: 'SOILED', name: 'Leichte Flecken', description: 'Kleine, oberflächliche Flecken', suggestedGrade: 'C' },
  { code: 'OIL_STAINS', category: 'SOILED', name: 'Ölflecken', description: 'Öl- oder Fettflecken vorhanden', suggestedGrade: 'D' },
  { code: 'MUDDY', category: 'SOILED', name: 'Schlammig', description: 'Schlamm- oder Erdverschmutzung', suggestedGrade: 'D' },
  { code: 'ODOR', category: 'SOILED', name: 'Riecht nach Gebrauch', description: 'Unangenehmer Geruch durch Gebrauch', suggestedGrade: 'C' },
  // DAMAGED
  { code: 'SLIGHTLY_DAMAGED', category: 'DAMAGED', name: 'Leicht beschädigt', description: 'Kleine Kratzer oder Dellen, funktionsfähig', suggestedGrade: 'C' },
  { code: 'DAMAGED', category: 'DAMAGED', name: 'Beschädigt', description: 'Sichtbare Schäden, eingeschränkt nutzbar', suggestedGrade: 'D' },
  { code: 'TORN', category: 'DAMAGED', name: 'Gerissen', description: 'Material gerissen oder aufgerissen', suggestedGrade: 'D' },
  { code: 'DISASSEMBLED', category: 'DAMAGED', name: 'Zerlegt', description: 'Produkt wurde auseinandergenommen', suggestedGrade: 'D' },
  { code: 'DEFECTIVE', category: 'DAMAGED', name: 'Defekt', description: 'Nicht funktionsfähig, irreparabel', suggestedGrade: 'F' },
];

export const GRADES = [
  { code: 'A', label: 'Grade A', description: 'Neu / Neuwertig', color: 'green' },
  { code: 'B', label: 'Grade B', description: 'Leicht gebraucht', color: 'lime' },
  { code: 'C', label: 'Grade C', description: 'Gebraucht / Flecken', color: 'yellow' },
  { code: 'D', label: 'Grade D', description: 'Beschädigt / Stark gebraucht', color: 'orange' },
  { code: 'F', label: 'Grade F', description: 'Defekt / Irreparabel', color: 'red' },
];

export const GRADE_COLORS = {
  A: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300', ring: 'ring-green-500' },
  B: { bg: 'bg-lime-100', text: 'text-lime-800', border: 'border-lime-300', ring: 'ring-lime-500' },
  C: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300', ring: 'ring-yellow-500' },
  D: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300', ring: 'ring-orange-500' },
  F: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300', ring: 'ring-red-500' },
};

export const STATUS_CONFIG = {
  pending: { label: 'Ausstehend', bg: 'bg-yellow-100', text: 'text-yellow-800', icon: 'Clock' },
  approved: { label: 'Genehmigt', bg: 'bg-blue-100', text: 'text-blue-800', icon: 'CheckCircle' },
  label_generated: { label: 'Label erstellt', bg: 'bg-indigo-100', text: 'text-indigo-800', icon: 'Tag' },
  in_transit: { label: 'Unterwegs', bg: 'bg-purple-100', text: 'text-purple-800', icon: 'Truck' },
  received: { label: 'Empfangen', bg: 'bg-cyan-100', text: 'text-cyan-800', icon: 'PackageCheck' },
  inspecting: { label: 'Prüfung', bg: 'bg-amber-100', text: 'text-amber-800', icon: 'Search' },
  completed: { label: 'Abgeschlossen', bg: 'bg-green-100', text: 'text-green-800', icon: 'CheckCircle2' },
  rejected: { label: 'Abgelehnt', bg: 'bg-red-100', text: 'text-red-800', icon: 'XCircle' },
  cancelled: { label: 'Storniert', bg: 'bg-gray-100', text: 'text-gray-800', icon: 'Ban' },
};

export const REFUND_METHODS = [
  { value: 'original_payment', label: 'Originalzahlungsmethode' },
  { value: 'store_credit', label: 'Gutschrift' },
  { value: 'exchange', label: 'Umtausch' },
  { value: 'bank_transfer', label: 'Banküberweisung' },
];
