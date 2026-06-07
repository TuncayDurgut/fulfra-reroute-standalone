/**
 * ReturnsPage - User-facing returns list + wizard trigger
 */
import { useState } from 'react';
import { RotateCcw, Plus, Clock, CheckCircle, XCircle, Truck, Eye } from 'lucide-react';
import ReturnWizard from '../../components/returns/ReturnWizard';
import { DUMMY_RETURNS } from '../../data/dummyOrders';
import { STATUS_CONFIG, GRADE_COLORS } from '../../data/returnReasons';
import toast from 'react-hot-toast';

export default function ReturnsPage() {
  const [showWizard, setShowWizard] = useState(false);
  const [returns, setReturns] = useState(DUMMY_RETURNS);
  const [selectedReturn, setSelectedReturn] = useState(null);

  const handleSubmitReturn = async (payload) => {
    // In production: await returnService.createReturn(payload)
    const newReturn = {
      id: `ret-${Date.now()}`,
      return_number: `RR-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      status: 'pending',
      original_order_id: payload.original_order_id,
      marketplace_source: payload.marketplace_source,
      customer_notes: payload.customer_notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items: payload.items,
      timeline: [{ status: 'pending', actor_type: 'user', notes: 'Retoure erstellt', created_at: new Date().toISOString() }],
    };
    setReturns(prev => [newReturn, ...prev]);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': case 'cancelled': return <XCircle className="h-4 w-4" />;
      case 'in_transit': return <Truck className="h-4 w-4" />;
      default: return <RotateCcw className="h-4 w-4" />;
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Retouren</h1>
          <p className="text-gray-500 mt-1">Verwalten Sie Ihre R\u00fccksendungen</p>
        </div>
        <button onClick={() => setShowWizard(true)} className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Neue Retoure
        </button>
      </div>

      {returns.length === 0 ? (
        <div className="card">
          <div className="text-center py-16 text-gray-400">
            <RotateCcw className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <h3 className="text-lg font-medium text-gray-600 mb-1">Keine Retouren</h3>
            <p className="text-sm">Hier werden Ihre R\u00fccksendungen angezeigt.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {returns.map((ret) => {
            const cfg = STATUS_CONFIG[ret.status] || STATUS_CONFIG.pending;
            return (
              <div key={ret.id} className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedReturn(ret)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center">
                      <RotateCcw className="h-6 w-6 text-primary-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">{ret.return_number}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.bg} ${cfg.text}`}>
                          {cfg.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {ret.original_order_id} &middot; {ret.marketplace_source} &middot; {ret.items?.length || 0} Artikel
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {new Date(ret.created_at).toLocaleDateString('de-DE')}
                    </p>
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1 mt-1">
                      <Eye className="h-3.5 w-3.5" /> Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Return Detail Modal */}
      {selectedReturn && (
        <ReturnDetailModal
          returnData={selectedReturn}
          onClose={() => setSelectedReturn(null)}
        />
      )}

      {/* Wizard */}
      {showWizard && (
        <ReturnWizard
          onClose={() => setShowWizard(false)}
          onSubmit={handleSubmitReturn}
        />
      )}
    </div>
  );
}

// Simple detail modal for user view
function ReturnDetailModal({ returnData, onClose }) {
  const cfg = STATUS_CONFIG[returnData.status] || STATUS_CONFIG.pending;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">{returnData.return_number}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <span className={`inline-block text-sm px-3 py-1 rounded-full font-medium ${cfg.bg} ${cfg.text} mb-4`}>
          {cfg.label}
        </span>

        <div className="space-y-3 mb-4">
          <div className="text-sm"><span className="text-gray-500">Bestellung:</span> <span className="font-medium">{returnData.original_order_id}</span></div>
          <div className="text-sm"><span className="text-gray-500">Marktplatz:</span> <span className="font-medium">{returnData.marketplace_source}</span></div>
          {returnData.customer_notes && (
            <div className="text-sm"><span className="text-gray-500">Anmerkung:</span> {returnData.customer_notes}</div>
          )}
        </div>

        <h3 className="font-semibold text-gray-900 mb-2">Artikel</h3>
        <div className="space-y-2 mb-4">
          {returnData.items?.map((item, i) => (
            <div key={i} className="p-3 bg-gray-50 rounded-lg text-sm">
              <p className="font-medium">{item.product_name}</p>
              <p className="text-gray-500">Menge: {item.quantity} &middot; Grund: {item.reason} &middot; Zustand: {item.condition}</p>
            </div>
          ))}
        </div>

        <h3 className="font-semibold text-gray-900 mb-2">Verlauf</h3>
        <div className="space-y-2">
          {returnData.timeline?.map((entry, i) => {
            const entryCfg = STATUS_CONFIG[entry.status] || {};
            return (
              <div key={i} className="flex items-start gap-3 text-sm">
                <div className={`w-2 h-2 rounded-full mt-1.5 ${entryCfg.bg?.replace('bg-', 'bg-') || 'bg-gray-300'}`} />
                <div>
                  <span className="font-medium">{entryCfg.label || entry.status}</span>
                  {entry.notes && <span className="text-gray-500"> \u2013 {entry.notes}</span>}
                  <p className="text-xs text-gray-400">{new Date(entry.created_at).toLocaleString('de-DE')}</p>
                </div>
              </div>
            );
          })}
        </div>

        <button onClick={onClose} className="btn-secondary w-full mt-6">Schlie\u00dfen</button>
      </div>
    </div>
  );
}
