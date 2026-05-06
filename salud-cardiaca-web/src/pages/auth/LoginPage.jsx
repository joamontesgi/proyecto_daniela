import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/Field';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }
    setLoading(true);
    const res = await login(email.trim(), password);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    const target =
      res.user?.rol === 'administrador'
        ? '/admin'
        : location.state?.from?.pathname || '/';
    navigate(target, { replace: true });
  };

  return (
    <div className="auth-shell">
      <div className="hero">
        <div className="pulse">♥</div>
        <h1>Salud Cardiaca</h1>
        <p>
          Plataforma para registrar y monitorear el riesgo cardiovascular de
          pacientes. Inicia sesión con tu cuenta o regístrate como paciente
          para comenzar.
        </p>
      </div>
      <div className="form-side">
        <form className="auth-card" onSubmit={onSubmit}>
          <h2 style={{ fontSize: 24, marginBottom: 4 }}>Iniciar sesión</h2>
          <p style={{ color: 'var(--muted)', marginTop: 0, marginBottom: 24 }}>
            Accede a tu panel.
          </p>

          {error && <div className="alert error">{error}</div>}

          <Input
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="ejemplo@correo.com"
            autoComplete="email"
          />
          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
            autoComplete="current-password"
          />
          <button className="btn full" disabled={loading} type="submit">
            {loading ? 'Entrando…' : 'Entrar'}
          </button>

          <p style={{ marginTop: 20, textAlign: 'center', color: 'var(--muted)' }}>
            ¿No tienes cuenta?{' '}
            <Link to="/register">Regístrate como paciente</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
