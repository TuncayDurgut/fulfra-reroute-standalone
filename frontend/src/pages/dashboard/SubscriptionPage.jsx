/**
 * SubscriptionPage - Subscription & Billing Management
 * Piece 8: Plans, usage tracking, invoices, Stripe prep
 */
import { useState } from 'react';
import {
  CreditCard, Download, TrendingUp, AlertTriangle, Check,
  Star, Zap, Crown, Building2, ChevronRight, FileText, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { subscriptionPlans, mockUsageData, mockInvoices } from '../../data/subscriptionPlans';

// Simple bar chart component (inline, no recharts dependency needed for basic)
function UsageChart({ data }) {
  const maxVal = Math.max(...data.map(d => d.limit));
  return (
    <div className="flex items-end gap-3 h-48 mt-4">
      {data.map((item, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full flex flex-col items-center justify-end h-40 relative">
            <div
              className="w-full bg-gray-200 rounded-t-sm absolute bottom-0"
              style={{ height: `${(item.limit / maxVal) * 100}%` }}
            />
            <div
              className={`w-3/4 rounded-t-sm absolute bottom-0 z-10 ${
                item.used >= item.limit ? 'bg-red-500' : 'bg-primary-500'
              }`}
              style={{ height: `${(item.used / maxVal) * 100}%` }}
            />
          </div>
          <span className="text-xs text-gray-500 mt-1">{item.month.split(' ')[0]}</span>
          <span className="text-xs font-medium">{item.used}</span>
        </div>
      ))}
    </div>
  );
}

export default function SubscriptionPage() {
  const [activeTab, setActiveTab] = useState('plans');
  const [currentPlan, setCurrentPlan] = useState(mockUsageData.currentPlan);
  const [usage] = useState(mockUsageData);
  const [invoices] = useState(mockInvoices);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const planIcons = { starter: Zap, growth: Star, scale: Crown, enterprise: Building2 };

  const handleUpgrade = (planId) => {
    setCurrentPlan(planId);
    toast.success(`Plan auf ${planId.charAt(0).toUpperCase() + planId.slice(1)} geändert!`);
  };

  const usagePercent = Math.round((usage.currentMonth.used / usage.currentMonth.limit) * 100);

  const tabs = [
    { id: 'plans', label: 'Tarife' },
    { id: 'usage', label: 'Nutzung' },
    { id: 'invoices', label: 'Rechnungen' },
    { id: 'payment', label: 'Zahlungsmethode' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Abonnement & Abrechnung</h1>
        <p className="text-gray-500 mt-1">Verwalten Sie Ihren Tarif, Nutzung und Rechnungen</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Plans Tab */}
      {activeTab === 'plans' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {subscriptionPlans.map(plan => {
              const Icon = planIcons[plan.id];
              const isCurrent = currentPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`card relative ${
                    plan.popular ? 'ring-2 ring-primary-500' : ''
                  } ${isCurrent ? 'bg-primary-50' : ''}`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      Beliebt
                    </span>
                  )}
                  {isCurrent && (
                    <span className="absolute -top-3 right-4 bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      Aktuell
                    </span>
                  )}
                  <div className="text-center mb-4">
                    <Icon className="h-8 w-8 mx-auto text-primary-600 mb-2" />
                    <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                    <div className="mt-2">
                      {plan.price ? (
                        <span className="text-3xl font-bold text-gray-900">
                          {plan.currency}{plan.price}
                        </span>
                      ) : (
                        <span className="text-xl font-bold text-gray-900">Auf Anfrage</span>
                      )}
                      {plan.price && (
                        <span className="text-gray-500 text-sm">/{plan.period}</span>
                      )}
                    </div>
                    {plan.returnLimit && (
                      <p className="text-sm text-gray-500 mt-1">
                        Bis zu {plan.returnLimit.toLocaleString('de-DE')} Retouren
                      </p>
                    )}
                  </div>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {!isCurrent ? (
                    <button
                      onClick={() => plan.price ? handleUpgrade(plan.id) : toast('Bitte kontaktieren Sie uns für Enterprise.')}
                      className={`w-full py-2.5 rounded-lg font-medium text-sm transition-colors ${
                        plan.popular
                          ? 'bg-primary-600 text-white hover:bg-primary-700'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {plan.price ? 'Auswählen' : 'Kontakt'}
                    </button>
                  ) : (
                    <div className="w-full py-2.5 rounded-lg font-medium text-sm text-center bg-green-100 text-green-700">
                      Aktiver Plan
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Usage Tab */}
      {activeTab === 'usage' && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Aktuelle Nutzung — Mai 2026</h2>
            <div className="flex items-center gap-4 mb-2">
              <span className="text-sm text-gray-600">Retouren verarbeitet</span>
              <span className="text-sm font-bold">{usage.currentMonth.used} / {usage.currentMonth.limit}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full transition-all ${
                  usagePercent >= 90 ? 'bg-red-500' : usagePercent >= 70 ? 'bg-yellow-500' : 'bg-primary-500'
                }`}
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">{usagePercent}% des Kontingents verbraucht</p>
            {usagePercent >= 80 && (
              <div className="mt-3 flex items-center gap-2 text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">Sie nähern sich Ihrem monatlichen Limit. Erwägen Sie ein Upgrade.</span>
              </div>
            )}
          </div>
          <div className="card">
            <h3 className="font-semibold mb-2">Nutzungsverlauf (letzte 6 Monate)</h3>
            <UsageChart data={usage.history} />
            <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-primary-500 rounded-sm inline-block" /> Verbraucht</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-gray-200 rounded-sm inline-block" /> Limit</span>
            </div>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-2">Überschreitungskosten</h3>
            <p className="text-sm text-gray-600">
              Jede Retoure über dem Kontingent wird mit <strong>{usage.currentMonth.overageRate.toFixed(2)} €</strong> pro Retoure berechnet.
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Aktuelle Überschreitung: <strong>{usage.currentMonth.overage} Retouren</strong> = {(usage.currentMonth.overage * usage.currentMonth.overageRate).toFixed(2)} €
            </p>
          </div>
        </div>
      )}

      {/* Invoices Tab */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Rechnungen</h2>
            <button className="btn-primary flex items-center gap-2">
              <FileText className="h-4 w-4" /> Rechnung erstellen
            </button>
          </div>
          <div className="card overflow-hidden p-0">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Rechnungs-Nr.</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Datum</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Plan</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Betrag</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{inv.id}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(inv.date).toLocaleDateString('de-DE')}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{inv.plan}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium">{inv.amount.toFixed(2)} €</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        inv.status === 'paid' ? 'bg-green-100 text-green-700' :
                        inv.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {inv.status === 'paid' ? 'Bezahlt' : inv.status === 'pending' ? 'Ausstehend' : 'Überfällig'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="text-primary-600 hover:text-primary-800">
                        <Download className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Tab */}
      {activeTab === 'payment' && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Zahlungsmethode</h2>
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <CreditCard className="h-8 w-8 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Keine Zahlungsmethode hinterlegt</p>
                <p className="text-xs text-gray-500">Fügen Sie eine Kreditkarte hinzu, um Ihren Plan zu aktivieren.</p>
              </div>
            </div>
            <button
              onClick={() => setShowPaymentForm(!showPaymentForm)}
              className="btn-primary mt-4 flex items-center gap-2"
            >
              <CreditCard className="h-4 w-4" /> Kreditkarte hinzufügen
            </button>
            {showPaymentForm && (
              <div className="mt-4 p-4 border border-gray-200 rounded-lg space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Karteninhaber</label>
                  <input type="text" placeholder="Max Mustermann" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kartennummer</label>
                  <input type="text" placeholder="4242 4242 4242 4242" className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ablaufdatum</label>
                    <input type="text" placeholder="MM/JJ" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CVC</label>
                    <input type="text" placeholder="123" className="input-field" />
                  </div>
                </div>
                <button
                  onClick={() => { setShowPaymentForm(false); toast.success('Kreditkarte gespeichert (Demo)'); }}
                  className="btn-primary w-full"
                >
                  Speichern
                </button>
                <p className="text-xs text-gray-400 text-center">
                  🔒 Stripe-Integration in Vorbereitung. Aktuell werden keine echten Zahlungen verarbeitet.
                </p>
              </div>
            )}
          </div>
          <div className="card">
            <h3 className="font-semibold mb-3">Abrechnungsverlauf</h3>
            <div className="space-y-2">
              {invoices.slice(0, 3).map(inv => (
                <div key={inv.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium">{inv.id}</p>
                      <p className="text-xs text-gray-500">{new Date(inv.date).toLocaleDateString('de-DE')}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium">{inv.amount.toFixed(2)} €</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
