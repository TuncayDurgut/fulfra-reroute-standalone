/**
 * Step 4: Confirmation - Review & Submit
 */
import { Package, Tag, FileText, Truck } from 'lucide-react';
import { RETURN_REASONS, GRADE_COLORS, GRADES, REFUND_METHODS } from '../../../data/returnReasons';

export default function StepConfirmation({ formData, updateFormData }) {
  const order = formData.selectedOrder;

  const getReasonLabel = (code) => {
    const r = RETURN_REASONS.find(r => r.code === code);
    return r ? r.name : code;
  };

  const getGradeLabel = (code) => {
    const g = GRADES.find(g => g.code === code);
    return g ? `${g.code} \u2013 ${g.description}` : code;
  };

  const totalItems = formData.selectedItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">\u00dcberpr\u00fcfung & Best\u00e4tigung</h3>
        <p className="text-sm text-gray-500 mt-1">
          Bitte \u00fcberpr\u00fcfen Sie Ihre Angaben vor dem Absenden.
        </p>
      </div>

      {/* Order info */}
      <div className="card mb-4">
        <div className="flex items-center gap-3 mb-3">
          <Package className="h-5 w-5 text-primary-600" />
          <h4 className="font-semibold text-gray-900">Bestellung</h4>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="text-gray-500">Bestell-Nr.:</span> <span className="font-medium">{order?.id}</span></div>
          <div><span className="text-gray-500">Marktplatz:</span> <span className="font-medium">{order?.marketplace}</span></div>
          <div><span className="text-gray-500">Datum:</span> <span className="font-medium">{order?.date && new Date(order.date).toLocaleDateString('de-DE')}</span></div>
          <div><span className="text-gray-500">Artikel:</span> <span className="font-medium">{totalItems} St\u00fcck</span></div>
        </div>
      </div>

      {/* Items */}
      <div className="card mb-4">
        <div className="flex items-center gap-3 mb-3">
          <Tag className="h-5 w-5 text-primary-600" />
          <h4 className="font-semibold text-gray-900">Artikel & Details</h4>
        </div>
        <div className="space-y-3">
          {formData.selectedItems.map((item) => {
            const details = formData.itemDetails[item.itemId] || {};
            const gradeColors = GRADE_COLORS[details.grade] || {};
            return (
              <div key={item.itemId} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">SKU: {item.sku} &middot; Menge: {item.quantity}</p>
                  </div>
                  {details.grade && (
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${gradeColors.bg} ${gradeColors.text}`}>
                      Grade {details.grade}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  <span className="text-gray-500">Grund:</span> {getReasonLabel(details.reason)}
                </div>
                {details.notes && (
                  <div className="mt-1 text-sm text-gray-600">
                    <span className="text-gray-500">Anmerkung:</span> {details.notes}
                  </div>
                )}
                {details.photos?.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {details.photos.map((p, i) => (
                      <img key={i} src={p.preview} alt="" className="w-12 h-12 rounded-lg object-cover border" />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Refund & Shipping options */}
      <div className="card">
        <div className="flex items-center gap-3 mb-3">
          <Truck className="h-5 w-5 text-primary-600" />
          <h4 className="font-semibold text-gray-900">Versand & Erstattung</h4>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Erstattungsmethode</label>
            <select
              value={formData.refundMethod}
              onChange={(e) => updateFormData({ refundMethod: e.target.value })}
              className="input-field"
            >
              {REFUND_METHODS.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Allgemeine Anmerkungen</label>
            <textarea
              value={formData.customerNotes}
              onChange={(e) => updateFormData({ customerNotes: e.target.value })}
              placeholder="Optionale Anmerkungen zur Retoure..."
              rows={2}
              className="input-field resize-none"
            />
          </div>

          <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
            <input
              type="checkbox"
              checked={formData.pickupRequested}
              onChange={(e) => updateFormData({ pickupRequested: e.target.checked })}
              className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
            />
            <div>
              <p className="text-sm font-medium text-gray-900">Abholung anfordern</p>
              <p className="text-xs text-gray-500">Ein Kurier holt das Paket bei Ihnen ab</p>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
