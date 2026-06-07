/**
 * KPIDashboard - Piece 6B: KPI stats cards + charts
 * Uses inline SVG charts (no external chart library needed)
 */
import { useState, useMemo } from 'react';
import {
  RotateCcw, Clock, Timer, Percent, TrendingUp,
  ArrowUpRight, ArrowDownRight, BarChart3
} from 'lucide-react';
import { STATUS_CONFIG } from '../../data/returnReasons';

export default function KPIDashboard({ returns }) {
  const [timeRange, setTimeRange] = useState('30');

  // Compute stats
  const stats = useMemo(() => {
    const now = new Date();
    const daysAgo = (d) => {
      const diff = now - new Date(d);
      return diff / (1000 * 60 * 60 * 24);
    };

    const inRange = returns.filter(r => daysAgo(r.created_at) <= parseInt(timeRange));
    const total = inRange.length;
    const pending = inRange.filter(r => r.status === 'pending').length;
    const completed = inRange.filter(r => r.status === 'completed').length;
    const rejected = inRange.filter(r => r.status === 'rejected').length;

    // Avg processing time (completed only)
    const completedReturns = inRange.filter(r => r.status === 'completed');
    let avgDays = 0;
    if (completedReturns.length > 0) {
      const totalDays = completedReturns.reduce((sum, r) => {
        return sum + daysAgo(r.created_at);
      }, 0);
      avgDays = (totalDays / completedReturns.length).toFixed(1);
    }

    // Return rate (dummy: returns / assumed 50 orders)
    const returnRate = total > 0 ? ((total / 50) * 100).toFixed(1) : '0.0';

    // By status
    const byStatus = {};
    inRange.forEach(r => {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
    });

    // By reason
    const byReason = {};
    inRange.forEach(r => {
      r.items?.forEach(item => {
        const reason = item.reason || 'other';
        byReason[reason] = (byReason[reason] || 0) + 1;
      });
    });

    // By grade
    const byGrade = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    inRange.forEach(r => {
      r.items?.forEach(item => {
        const grade = item.condition || 'C';
        if (byGrade[grade] !== undefined) byGrade[grade]++;
      });
    });

    // Daily trend (last N days)
    const trend = [];
    for (let i = parseInt(timeRange) - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = returns.filter(r => r.created_at.split('T')[0] === dateStr).length;
      trend.push({ date: dateStr, count });
    }

    return { total, pending, completed, rejected, avgDays, returnRate, byStatus, byReason, byGrade, trend };
  }, [returns, timeRange]);

  const STAT_CARDS = [
    {
      title: 'Retouren gesamt',
      value: stats.total,
      icon: RotateCcw,
      color: 'primary',
      change: '+12%',
      up: true,
    },
    {
      title: 'Ausstehend',
      value: stats.pending,
      icon: Clock,
      color: 'yellow',
      change: stats.pending > 0 ? 'Aktion erforderlich' : 'Keine',
      up: null,
    },
    {
      title: '\u00d8 Bearbeitungszeit',
      value: `${stats.avgDays} Tage`,
      icon: Timer,
      color: 'green',
      change: '-8%',
      up: false,
    },
    {
      title: 'Retourenquote',
      value: `${stats.returnRate}%`,
      icon: Percent,
      color: 'red',
      change: '-2%',
      up: false,
    },
  ];

  const colorMap = {
    primary: { bg: 'bg-primary-50', icon: 'text-primary-600' },
    yellow: { bg: 'bg-yellow-50', icon: 'text-yellow-600' },
    green: { bg: 'bg-green-50', icon: 'text-green-600' },
    red: { bg: 'bg-red-50', icon: 'text-red-600' },
  };

  return (
    <div>
      {/* Time filter */}
      <div className="flex justify-end mb-4">
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="input-field w-auto text-sm"
        >
          <option value="7">Letzte 7 Tage</option>
          <option value="30">Letzte 30 Tage</option>
          <option value="90">Letzte 90 Tage</option>
          <option value="365">Letztes Jahr</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {STAT_CARDS.map((card, i) => {
          const colors = colorMap[card.color];
          return (
            <div key={i} className="card">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center`}>
                  <card.icon className={`h-5 w-5 ${colors.icon}`} />
                </div>
                {card.up !== null && (
                  <span className={`text-xs font-medium flex items-center gap-0.5 ${
                    card.up ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {card.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {card.change}
                  </span>
                )}
                {card.up === null && card.change && (
                  <span className="text-xs font-medium text-yellow-600">{card.change}</span>
                )}
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-sm text-gray-500 mt-1">{card.title}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Status Distribution */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Retouren nach Status</h3>
          <div className="space-y-3">
            {Object.entries(stats.byStatus).map(([status, count]) => {
              const cfg = STATUS_CONFIG[status] || {};
              const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
              return (
                <div key={status}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{cfg.label || status}</span>
                    <span className="text-gray-500">{count} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-500 ${
                        status === 'completed' ? 'bg-green-500' :
                        status === 'pending' ? 'bg-yellow-500' :
                        status === 'rejected' ? 'bg-red-500' :
                        status === 'approved' ? 'bg-blue-500' :
                        status === 'in_transit' ? 'bg-purple-500' :
                        'bg-gray-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Grade Distribution */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Zustandsverteilung (Grade)</h3>
          <div className="flex items-end justify-center gap-4 h-48">
            {Object.entries(stats.byGrade).map(([grade, count]) => {
              const maxCount = Math.max(...Object.values(stats.byGrade), 1);
              const height = (count / maxCount) * 100;
              const gradeColorMap = {
                A: 'bg-green-500', B: 'bg-lime-500', C: 'bg-yellow-500',
                D: 'bg-orange-500', F: 'bg-red-500',
              };
              return (
                <div key={grade} className="flex flex-col items-center gap-1">
                  <span className="text-xs font-semibold text-gray-600">{count}</span>
                  <div
                    className={`w-12 rounded-t-lg transition-all duration-500 ${gradeColorMap[grade]}`}
                    style={{ height: `${Math.max(height, 8)}%` }}
                  />
                  <span className="text-sm font-bold text-gray-700">{grade}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reason Distribution */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Retouren nach Grund</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.entries(stats.byReason).sort((a, b) => b[1] - a[1]).map(([reason, count]) => {
            const reasonLabels = {
              defective: 'Defekt', wrong_item: 'Falscher Artikel', not_as_described: 'Nicht wie beschrieben',
              changed_mind: 'Meinung ge\u00e4ndert', size_fit: 'Gr\u00f6\u00dfe/Passform', damaged_in_transit: 'Transportschaden',
              other: 'Sonstiges',
            };
            return (
              <div key={reason} className="p-3 bg-gray-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-900">{count}</p>
                <p className="text-xs text-gray-500 mt-1">{reasonLabels[reason] || reason}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
