import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import KensLogo from './KensLogo';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isLoggedIn, isAdmin, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center bg-canvas px-4">
        <KensLogo />
        <div
          className="mt-6 h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand"
          role="status"
          aria-label="Restoring session"
        />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/customer-dashboard" replace />;
  }

  return children;
}
