import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ProtectedRoute, RoleRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import PatientDashboardPage from './pages/paciente/PatientDashboardPage';
import MyMeasurementsPage from './pages/paciente/MyMeasurementsPage';
import NewMeasurementPage from './pages/paciente/NewMeasurementPage';
import MeasurementDetailPage from './pages/paciente/MeasurementDetailPage';
import ProfilePage from './pages/paciente/ProfilePage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import UsersListPage from './pages/admin/UsersListPage';
import UserFormPage from './pages/admin/UserFormPage';
import UserDetailPage from './pages/admin/UserDetailPage';
import HistoryPage from './pages/admin/HistoryPage';
import UserMeasurementsPage from './pages/admin/UserMeasurementsPage';

const PATIENT_LINKS = [
  { to: '/', label: 'Inicio', icon: '⌂', end: true },
  { to: '/mediciones', label: 'Mis mediciones', icon: '♥' },
  { to: '/mediciones/nueva', label: 'Nueva medición', icon: '＋' },
  { to: '/perfil', label: 'Mi perfil', icon: '◉' },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: '▦', end: true },
  { to: '/admin/usuarios', label: 'Usuarios', icon: '⚇' },
  { to: '/admin/historico', label: 'Histórico', icon: '♥' },
  { to: '/admin/perfil', label: 'Mi perfil', icon: '◉' },
];

function HomeRedirect() {
  const { user } = useAuth();
  if (user?.rol === 'administrador') return <Navigate to="/admin" replace />;
  return <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />

      <Route
        element={
          <ProtectedRoute>
            <RoleRoute role="paciente">
              <Layout links={PATIENT_LINKS} />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<PatientDashboardPage />} />
        <Route path="/mediciones" element={<MyMeasurementsPage />} />
        <Route path="/mediciones/nueva" element={<NewMeasurementPage />} />
        <Route path="/mediciones/:id" element={<MeasurementDetailPage />} />
        <Route path="/perfil" element={<ProfilePage />} />
      </Route>

      <Route
        element={
          <ProtectedRoute>
            <RoleRoute role="administrador">
              <Layout links={ADMIN_LINKS} />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/usuarios" element={<UsersListPage />} />
        <Route path="/admin/usuarios/nuevo" element={<UserFormPage />} />
        <Route path="/admin/usuarios/:id" element={<UserDetailPage />} />
        <Route path="/admin/usuarios/:id/editar" element={<UserFormPage />} />
        <Route path="/admin/usuarios/:id/mediciones" element={<UserMeasurementsPage />} />
        <Route path="/admin/historico" element={<HistoryPage />} />
        <Route path="/admin/historico/:id" element={<MeasurementDetailPage asAdmin />} />
        <Route path="/admin/perfil" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

function PublicOnly({ children }) {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) {
    return user?.rol === 'administrador'
      ? <Navigate to="/admin" replace />
      : <Navigate to="/" replace />;
  }
  return children;
}
