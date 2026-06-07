/**
 * DashboardHome - ReRoute overview page with returns stats
 */
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { RotateCcw, Clock, CheckCircle, PlusCircle } from 'lucide-react';

const stats = [
  { label: 'Offene Retouren', value: '0', icon: Clock, color: 'bg-amber-50 text-amber-600' },
  { label: 'In Bearbeitung', value: '0', icon: RotateCcw, color: 'bg-blue-50 text-blue-600' },
  { label: 'Abgeschlossen', value: '0', icon: CheckCircle, color: 'bg-green-50 text-green-600' },
];

export default function DashboardHome() {
  const { profile } = useAuth();

  return (
    <div>
      {/* Welcome */}
      <div className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Willkommen{profile?.full_name ? `, ${profile.full_name}` : ''}!
          </h1>
          <p className="text-gray-500 mt-1">
            ReRoute &mdash; Ihr Retourenmanagement auf einen Blick.
          </p>
        </div>
        <Link to="/returns" className="btn-primary inline-flex items-center gap-2">
          <PlusCircle className="h-5 w-5" />
          Neue Retoure
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card flex items-center gap-4">
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Returns Placeholder */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Letzte Retouren</h2>
        <div className="text-center py-10 text-gray-400">
          <RotateCcw className="h-10 w-10 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Noch keine Retouren vorhanden</p>
          <Link to="/returns" className="text-primary-600 hover:underline text-sm mt-2 inline-block">
            Erste Retoure anlegen
          </Link>
        </div>
      </div>
    </div>
  );
}
