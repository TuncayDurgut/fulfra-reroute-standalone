/**
 * AdminReturnDetailModal - Detailed view with admin actions
 */
import { useState } from 'react';
import {
  X, CheckCircle, XCircle, MessageSquare, Clock,
  Package, Tag, FileText, Truck, User, Shield
} from 'lucide-react';
import { STATUS_CONFIG, GRADE_COLORS } from '../../data/returnReasons';
import toast from 'react-hot-toast';

const ALLOWED_TRANSITIONS = {
  pending: ['approved', 'rejected'],
  approved: ['label_generated'],
  label_generated: ['in_transit'],
  in_transit: ['received'],
  received: ['inspecting'],
  inspecting: ['completed', 'rejected'],
};

export default function AdminReturnDetailModal({ returnData, onClose, onUpdate }) {
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  const cfg = STATUS_CONFIG[returnData.status] || STATUS_CONFIG.pending;
  const allowedNext = ALLOWED_TRANSITIONS[returnData.status] || [];

  const handleStatusChange = async (newStatus) => {
    setProcessing(true);
    try {
      const newTimeline = [
        ...(returnData.timeline || []),
        {
          status: newStatus,
          actor_type: 'admin',
          notes: adminNotes || `Status ge\u00e4ndert zu ${STATUS_CONFIG[newStatus]?.label || newStatus}`,
          created_at: new Date().toISOString(),
        },
      ];
      onUpdate(returnData.id, {
        status: newStatus,
        timeline: newTimeline,
        admin_notes: adminNotes || undefined,
      });
      toast.success(`Status ge\u00e4ndert: ${STATUS_CONFIG[newStatus]?.label}`);
      setAdminNotes('');
    } catch (err) {
      toast.error('Fehler beim Aktualisieren');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{returnData.return_number}</h2>
            <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium mt-1 ${cfg.bg} ${cfg.text}`}>
              {cfg.label}
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Return Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-500 block text-xs mb-1">Bestellung</span>
              <span className="font-semibold">{returnData.original_order_id}</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-500 block text-xs mb-1">Marktplatz</span>
              <span className="font-semibold">{returnData.marketplace_source}</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-500 block text-xs mb-1">Erstellt</span>
              <span className="font-semibold">{new Date(returnData.created_at).toLocaleString('de-DE')}</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-500 block text-xs mb-1">Aktualisiert</span>
              <span className="font-semibold">{new Date(returnData.updated_at).toLocaleString('de-DE')}</span>
            </div>
          </div>

          {returnData.customer_notes && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
              <span className="font-medium text-yellow-800">Kundenanmerkung:</span> {returnData.customer_notes}
            </div>
          )}

          {/* Items */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary-600" /> Artikel
            </h3>
            <div className="space-y-2">
              {returnData.items?.map((item, i) => {
                const gradeColors = GRADE_COLORS[item.condition] || {};
                return (
                  <div key={i} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{item.product_name}</p>
                        <p className="text-xs text-gray-500">
                          SKU: {item.product_sku} &middot; Menge: {item.quantity} &middot; Grund: {item.reason}
                        </p>
                        {item.reason_detail && (
                          <p className="text-xs text-gray-600 mt-1">{item.reason_detail}</p>
                        )}
                      </div>
                      {item.condition && (
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${gradeColors.bg} ${gradeColors.text}`}>
                          Grade {item.condition}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary-600" /> Verlauf
            </h3>
            <div className="space-y-3 pl-4 border-l-2 border-gray-200">
              {returnData.timeline?.map((entry, i) => {
                const entryCfg = STATUS_CONFIG[entry.status] || {};
                return (
                  <div key={i} className="relative">
                    <div className={`absolute -left-[21px] w-3 h-3 rounded-full border-2 border-white ${
                      i === returnData.timeline.length - 1 ? 'bg-primary-500' : 'bg-gray-300'
                    }`} />
                    <div className="ml-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{entryCfg.label || entry.status}</span>
                        <span className="text-xs text-gray-400">
                          {entry.actor_type === 'admin' ? '(Admin)' : entry.actor_type === 'user' ? '(Kunde)' : '(System)'}
                        </span>
                      </div>
                      {entry.notes && <p className="text-sm text-gray-600">{entry.notes}</p>}
                      <p className="text-xs text-gray-400">{new Date(entry.created_at).toLocaleString('de-DE')}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Admin Actions */}
          {allowedNext.length > 0 && (
            <div className="border-t border-gray-100 pt-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary-600" /> Admin-Aktionen
              </h3>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Admin-Notiz (optional)..."
                rows={2}
                className="input-field resize-none mb-3"
              />
              <div className="flex flex-wrap gap-2">
                {allowedNext.map(status => {
                  const nextCfg = STATUS_CONFIG[status] || {};
                  const isReject = status === 'rejected';
                  return (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(status)}
                      disabled={processing}
                      className={`text-sm py-2 px-4 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
                        isReject
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-primary-600 hover:bg-primary-700 text-white'
                      }`}
                    >
                      {isReject ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                      {nextCfg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
