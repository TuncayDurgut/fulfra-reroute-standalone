/**
 * AdminReturnsPage - Piece 6: Admin Operations Inbox + KPI Dashboard
 */
import { useState, useMemo } from 'react';
import {
  RotateCcw, Search, Filter, Download, CheckCircle, XCircle,
  Clock, Eye, ChevronDown, BarChart3, TrendingUp, Timer, Percent,
  ArrowUpRight, ArrowDownRight, Package
} from 'lucide-react';
import { DUMMY_RETURNS } from '../../data/dummyOrders';
import { STATUS_CONFIG, GRADE_COLORS } from '../../data/returnReasons';
import AdminReturnDetailModal from '../../components/admin/AdminReturnDetailModal';
import KPIDashboard from '../../components/admin/KPIDashboard';
import toast from 'react-hot-toast';

export default function AdminReturnsPage() {
  const [returns, setReturns] = useState(DUMMY_RETURNS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState('inbox'); // 'inbox' | 'dashboard'

  // Filtered returns
  const filteredReturns = useMemo(() => {
    return returns.filter(r => {
      const matchesSearch = !searchQuery ||
        r.return_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.original_order_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.marketplace_source?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = !statusFilter || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [returns, searchQuery, statusFilter]);

  // Toggle selection
  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredReturns.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredReturns.map(r => r.id));
    }
  };

  // Bulk actions
  const handleBulkApprove = () => {
    setReturns(prev => prev.map(r =>
      selectedIds.includes(r.id) && r.status === 'pending'
        ? { ...r, status: 'approved', updated_at: new Date().toISOString() }
        : r
    ));
    toast.success(`${selectedIds.length} Retouren genehmigt`);
    setSelectedIds([]);
  };

  const handleBulkReject = () => {
    setReturns(prev => prev.map(r =>
      selectedIds.includes(r.id) && r.status === 'pending'
        ? { ...r, status: 'rejected', updated_at: new Date().toISOString() }
        : r
    ));
    toast.success(`${selectedIds.length} Retouren abgelehnt`);
    setSelectedIds([]);
  };

  const handleExportCSV = () => {
    const headers = ['Return Nr.', 'Status', 'Bestellung', 'Marktplatz', 'Erstellt'];
    const rows = filteredReturns.map(r => [
      r.return_number, r.status, r.original_order_id, r.marketplace_source,
      new Date(r.created_at).toLocaleDateString('de-DE')
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'retouren_export.csv'; a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exportiert');
  };

  const handleUpdateReturn = (returnId, updates) => {
    setReturns(prev => prev.map(r =>
      r.id === returnId ? { ...r, ...updates, updated_at: new Date().toISOString() } : r
    ));
    setSelectedReturn(prev => prev?.id === returnId ? { ...prev, ...updates } : prev);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Retouren-Verwaltung</h1>
          <p className="text-gray-500 mt-1">Operations Inbox & KPI Dashboard</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1 w-fit">
        <button
          onClick={() => setActiveTab('inbox')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'inbox'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Package className="h-4 w-4 inline mr-1.5" />
          Operations Inbox
        </button>
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'dashboard'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <BarChart3 className="h-4 w-4 inline mr-1.5" />
          KPI Dashboard
        </button>
      </div>

      {activeTab === 'dashboard' ? (
        <KPIDashboard returns={returns} />
      ) : (
        <>
          {/* Filters & Search */}
          <div className="card mb-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Suche nach Return-Nr., Bestellung, Marktplatz..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field w-auto"
              >
                <option value="">Alle Status</option>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <option key={key} value={key}>{cfg.label}</option>
                ))}
              </select>
              <button onClick={handleExportCSV} className="btn-secondary flex items-center gap-2">
                <Download className="h-4 w-4" /> CSV Export
              </button>
            </div>
          </div>

          {/* Bulk actions */}
          {selectedIds.length > 0 && (
            <div className="mb-4 p-3 bg-primary-50 rounded-xl flex items-center justify-between">
              <span className="text-sm font-medium text-primary-700">
                {selectedIds.length} ausgew\u00e4hlt
              </span>
              <div className="flex gap-2">
                <button onClick={handleBulkApprove} className="btn-primary text-sm py-1.5 px-3 flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5" /> Genehmigen
                </button>
                <button onClick={handleBulkReject} className="btn-danger text-sm py-1.5 px-3 flex items-center gap-1">
                  <XCircle className="h-3.5 w-3.5" /> Ablehnen
                </button>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedIds.length === filteredReturns.length && filteredReturns.length > 0}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 text-primary-600 rounded border-gray-300"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Return Nr.</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Bestellung</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Marktplatz</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Artikel</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Erstellt</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Aktion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredReturns.map((ret) => {
                    const cfg = STATUS_CONFIG[ret.status] || STATUS_CONFIG.pending;
                    return (
                      <tr key={ret.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(ret.id)}
                            onChange={() => toggleSelect(ret.id)}
                            className="w-4 h-4 text-primary-600 rounded border-gray-300"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-gray-900 text-sm">{ret.return_number}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${cfg.bg} ${cfg.text}`}>
                            {cfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{ret.original_order_id}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{ret.marketplace_source}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{ret.items?.length || 0}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {new Date(ret.created_at).toLocaleDateString('de-DE')}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setSelectedReturn(ret)}
                            className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1"
                          >
                            <Eye className="h-3.5 w-3.5" /> Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredReturns.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                        Keine Retouren gefunden.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Detail Modal */}
      {selectedReturn && (
        <AdminReturnDetailModal
          returnData={selectedReturn}
          onClose={() => setSelectedReturn(null)}
          onUpdate={handleUpdateReturn}
        />
      )}
    </div>
  );
}
