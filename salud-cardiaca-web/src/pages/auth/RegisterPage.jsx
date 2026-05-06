import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input, ChipsSelect } from '../../components/Field';

const initial = {
  cedula: '',
  nombres: '',
  apellidos: '',
  email: '',
  fecha_nacimiento: '',
  sexo_biologico: 'Femenino',
  telefono: '',
  pais: 'Colombia',
  departamento: '',
  ciudad: '',
  direccion: '',
  password: '',
  password_confirmation: '',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate('/', { replace: true });
  };

  return (
    <div className="auth-shell">
      <div className="hero">
        <div className="pulse">♥</div>
        <h1>Crea tu cuenta</h1>
        <p>
          El registro público crea automáticamente una cuenta de paciente. Tras
          registrarte podrás reportar tus mediciones cardiovasculares y llevar
          el control de tu salud.
        </p>
      </div>

      <div className="form-side">
        <form className="auth-card wide" onSubmit={onSubmit}>
          <h2 style={{ fontSize: 24, marginBottom: 4 }}>Registro de paciente</h2>
          <p style={{ color: 'var(--muted)', marginTop: 0, marginBottom: 24 }}>
            Completa tus datos personales.
          </p>

          {error && <div className="alert error">{error}</div>}

          <div className="row-2">
            <Input label="Cédula" value={form.cedula} onChange={(v) => set('cedula', v)} />
            <Input label="Correo" type="email" value={form.email} onChange={(v) => set('email', v)} />
          </div>
          <div className="row-2">
            <Input label="Nombres" value={form.nombres} onChange={(v) => set('nombres', v)} />
            <Input label="Apellidos" value={form.apellidos} onChange={(v) => set('apellidos', v)} />
          </div>
          <div className="row-2">
            <Input
              label="Fecha de nacimiento"
              type="date"
              value={form.fecha_nacimiento}
              onChange={(v) => set('fecha_nacimiento', v)}
            />
            <ChipsSelect
              label="Sexo biológico"
              value={form.sexo_biologico}
              onChange={(v) => set('sexo_biologico', v)}
              options={['Femenino', 'Masculino']}
            />
          </div>
          <Input label="Teléfono" value={form.telefono} onChange={(v) => set('telefono', v)} />
          <div className="row-2">
            <Input label="País" value={form.pais} onChange={(v) => set('pais', v)} />
            <Input label="Departamento" value={form.departamento} onChange={(v) => set('departamento', v)} />
          </div>
          <div className="row-2">
            <Input label="Ciudad" value={form.ciudad} onChange={(v) => set('ciudad', v)} />
            <Input label="Dirección" value={form.direccion} onChange={(v) => set('direccion', v)} />
          </div>
          <div className="row-2">
            <Input
              label="Contraseña"
              type="password"
              value={form.password}
              onChange={(v) => set('password', v)}
              helper="Mínimo 8 caracteres"
              autoComplete="new-password"
            />
            <Input
              label="Confirmar contraseña"
              type="password"
              value={form.password_confirmation}
              onChange={(v) => set('password_confirmation', v)}
              autoComplete="new-password"
            />
          </div>

          <button className="btn full" disabled={loading} type="submit">
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>

          <p style={{ marginTop: 20, textAlign: 'center', color: 'var(--muted)' }}>
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
