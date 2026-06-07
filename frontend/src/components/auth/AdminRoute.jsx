/**
 * AdminRoute - Restricts access to admin users only
 */
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function AdminRoute({ children }) {
  const { isAdmin, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    toast.error('Nur f\u00fcr Administratoren zug\u00e4nglich.');
    return <Navigate to="/" replace />;
  }

  return children;
}
