import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from './Loading';

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading size="lg" />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

export function RoleRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading size="lg" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.rol !== role) {
    return user.rol === 'administrador'
      ? <Navigate to="/admin" replace />
      : <Navigate to="/" replace />;
  }
  return children;
}
