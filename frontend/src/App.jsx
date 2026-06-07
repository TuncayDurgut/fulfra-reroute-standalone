import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import AuthCallbackPage from './pages/auth/AuthCallbackPage';

// Dashboard pages (ReRoute — Returns focused)
import DashboardHome from './pages/dashboard/DashboardHome';
import ReturnsPage from './pages/dashboard/ReturnsPage';
import AdminReturnsPage from './pages/dashboard/AdminReturnsPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import SubscriptionPage from './pages/dashboard/SubscriptionPage';
import MarketplacePage from './pages/dashboard/MarketplacePage';

// Layout & Guards
import DashboardLayout from './components/layout/DashboardLayout';
import PrivateRoute from './components/auth/PrivateRoute';
import AdminRoute from './components/auth/AdminRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

export default function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" text="Wird geladen..." />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />

      {/* Protected dashboard routes */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<DashboardHome />} />
        <Route path="returns" element={<ReturnsPage />} />
        <Route path="marketplace" element={<MarketplacePage />} />
        <Route path="subscription" element={<SubscriptionPage />} />
        <Route path="profile" element={<ProfilePage />} />

        {/* Admin-only routes */}
        <Route
          path="admin/returns"
          element={
            <AdminRoute>
              <AdminReturnsPage />
            </AdminRoute>
          }
        />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
