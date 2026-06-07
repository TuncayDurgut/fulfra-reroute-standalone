/**
 * MarketplacePage - Marketplace connections management
 * Piece 7A: Connect/disconnect marketplaces, manage credentials
 */
import { useState } from 'react';
import { Link2, Unlink, RefreshCw, CheckCircle, XCircle, Eye, EyeOff, Wifi, WifiOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { marketplaces as initialMarketplaces } from '../../data/marketplaces';

export default function MarketplacePage() {
  const [marketplaces, setMarketplaces] = useState(initialMarketplaces);
  const [expandedId, setExpandedId] = useState(null);
  const [credentials, setCredentials] = useState({});
  const [showPasswords, setShowPasswords] = useState({});
  const [testing, setTesting] = useState(null);
  const [syncing, setSyncing] = useState(null);

  const handleToggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleCredentialChange = (mpId, fieldKey, value) => {
    setCredentials(prev => ({
      ...prev,
      [mpId]: { ...(prev[mpId] || {}), [fieldKey]: value },
    }));
  };

  const handleConnect = (mpId) => {
    const mpCreds = credentials[mpId] || {};
    const mp = marketplaces.find(m => m.id === mpId);
    const allFilled = mp.fields.every(f => mpCreds[f.key]?.trim());
    if (!allFilled) {
      toast.error('Bitte füllen Sie alle Felder aus.');
      return;
    }
    setMarketplaces(prev => prev.map(m =>
      m.id === mpId ? { ...m, status: 'connected', lastSync: new Date().toISOString() } : m
    ));
    toast.success(`${mp.name} erfolgreich verbunden!`);
  };

  const handleDisconnect = (mpId) => {
    const mp = marketplaces.find(m => m.id === mpId);
    setMarketplaces(prev => prev.map(m =>
      m.id === mpId ? { ...m, status: 'disconnected', lastSync: null } : m
    ));
    setCredentials(prev => ({ ...prev, [mpId]: {} }));
    toast.success(`${mp.name} getrennt.`);
  };

  const handleTestConnection = async (mpId) => {
    setTesting(mpId);
    await new Promise(r => setTimeout(r, 1500));
    toast.success('Verbindung erfolgreich getestet!');
    setTesting(null);
  };

  const handleSyncAll = async () => {
    setSyncing('all');
    await new Promise(r => setTimeout(r, 2000));
    setMarketplaces(prev => prev.map(m =>
      m.status === 'connected' ? { ...m, lastSync: new Date().toISOString() } : m
    ));
    toast.success('Alle verbundenen Marktplätze synchronisiert!');
    setSyncing(null);
  };

  const connectedCount = marketplaces.filter(m => m.status === 'connected').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Marktplatz-Anbindungen</h1>
          <p className="text-gray-500 mt-1">
            {connectedCount} von {marketplaces.length} Marktplätzen verbunden
          </p>
        </div>
        <button
          onClick={handleSyncAll}
          disabled={connectedCount === 0 || syncing}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          Alle synchronisieren
        </button>
      </div>

      {/* Marketplace Cards */}
      <div className="grid gap-4">
        {marketplaces.map((mp) => (
          <div key={mp.id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-3xl">{mp.logo}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900">{mp.name}</h3>
                    {mp.status === 'connected' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        <Wifi className="h-3 w-3" /> Verbunden
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                        <WifiOff className="h-3 w-3" /> Getrennt
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">{mp.description}</p>
                  {mp.lastSync && (
                    <p className="text-xs text-gray-400 mt-1">
                      Letzte Synchronisierung: {new Date(mp.lastSync).toLocaleString('de-DE')}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {mp.status === 'connected' && (
                  <button
                    onClick={() => handleDisconnect(mp.id)}
                    className="btn-danger flex items-center gap-1 text-sm py-2 px-3"
                  >
                    <Unlink className="h-4 w-4" /> Trennen
                  </button>
                )}
                <button
                  onClick={() => handleToggleExpand(mp.id)}
                  className="btn-secondary flex items-center gap-1 text-sm py-2 px-3"
                >
                  {expandedId === mp.id ? 'Schließen' : 'Konfigurieren'}
                </button>
              </div>
            </div>

            {/* Expanded credentials form */}
            {expandedId === mp.id && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mp.fields.map((field) => (
                    <div key={field.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {field.label}
                      </label>
                      <div className="relative">
                        <input
                          type={field.type === 'password' && !showPasswords[`${mp.id}-${field.key}`] ? 'password' : 'text'}
                          value={credentials[mp.id]?.[field.key] || ''}
                          onChange={(e) => handleCredentialChange(mp.id, field.key, e.target.value)}
                          placeholder={field.placeholder || ''}
                          className="input-field pr-10"
                        />
                        {field.type === 'password' && (
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({
                              ...prev,
                              [`${mp.id}-${field.key}`]: !prev[`${mp.id}-${field.key}`]
                            }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords[`${mp.id}-${field.key}`] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-4">
                  {mp.status !== 'connected' ? (
                    <button onClick={() => handleConnect(mp.id)} className="btn-primary flex items-center gap-2">
                      <Link2 className="h-4 w-4" /> Verbinden
                    </button>
                  ) : null}
                  <button
                    onClick={() => handleTestConnection(mp.id)}
                    disabled={testing === mp.id}
                    className="btn-secondary flex items-center gap-2"
                  >
                    {testing === mp.id ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle className="h-4 w-4" />
                    )}
                    Verbindung testen
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
