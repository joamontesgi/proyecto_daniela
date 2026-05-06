import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ links, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initial = (user?.nombres || '?').slice(0, 1).toUpperCase();

  const onLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">♥</span>
          Salud Cardiaca
        </div>
        <nav className="nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <span style={{ width: 18, display: 'inline-block', textAlign: 'center' }}>
                {l.icon}
              </span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="user-block">
          <div className="avatar">{initial}</div>
          <div className="user-info">
            <div className="name">{user?.nombres} {user?.apellidos}</div>
            <div className="role">{user?.rol}</div>
          </div>
          <button
            className="btn ghost sm"
            onClick={onLogout}
            title="Cerrar sesión"
          >
            ⎋
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
