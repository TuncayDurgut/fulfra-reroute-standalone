/**
 * Sidebar - Navigation sidebar with role-based menu items (ReRoute)
 */
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../common/Logo';
import {
  LayoutDashboard,
  RotateCcw,
  User,
  Store,
  CreditCard,
  X,
  Shield,
} from 'lucide-react';

const userLinks = [
  { to: '/', icon: LayoutDashboard, label: '\u00dcbersicht', end: true },
  { to: '/returns', icon: RotateCcw, label: 'Retouren' },
  { to: '/marketplace', icon: Store, label: 'Marktpl\u00e4tze' },
  { to: '/subscription', icon: CreditCard, label: 'Abonnement' },
  { to: '/profile', icon: User, label: 'Profil' },
];

const adminLinks = [
  { to: '/admin/returns', icon: RotateCcw, label: 'Retouren-Verwaltung' },
];

export default function Sidebar({ open, onClose }) {
  const { isAdmin, profile } = useAuth();

  const linkClasses = ({ isActive }) =>
    `sidebar-link ${isActive ? 'active' : ''}`;

  return (
    <aside
      className={`
        fixed top-0 left-0 z-30 h-full w-64 bg-white border-r border-gray-200
        flex flex-col transition-transform duration-300 ease-in-out
        lg:translate-x-0
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
        <Logo size="sm" />
        <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-600">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Men\u00fc
        </p>
        {userLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={linkClasses}
            onClick={onClose}
          >
            <link.icon className="h-5 w-5" />
            {link.label}
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="pt-4 pb-2">
              <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5" />
                Admin
              </p>
            </div>
            {adminLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={linkClasses}
                onClick={onClose}
              >
                <link.icon className="h-5 w-5" />
                {link.label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-sm font-semibold text-primary-700">
              {(profile?.full_name || profile?.email || '?')[0].toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {profile?.full_name || 'Benutzer'}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {profile?.role === 'admin' ? 'Administrator' : 'Benutzer'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
