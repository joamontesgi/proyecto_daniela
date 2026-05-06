import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminUsersApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { Input, ChipsSelect, Toggle } from '../../components/Field';
import Loading from '../../components/Loading';

const empty = {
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
  rol: 'paciente',
  activo: true,
};

export default function UserFormPage() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();

  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!editing) return;
    (async () => {
      try {
        const data = await adminUsersApi.show(id);
        const u = data?.user || {};
        setForm({
          cedula: u.cedula || '',
          nombres: u.nombres || '',
          apellidos: u.apellidos || '',
          email: u.email || '',
          fecha_nacimiento: (u.fecha_nacimiento || '').slice(0, 10),
          sexo_biologico: u.sexo_biologico || 'Femenino',
          telefono: u.telefono || '',
          pais: u.pais || '',
          departamento: u.departamento || '',
          ciudad: u.ciudad || '',
          direccion: u.direccion || '',
          password: '',
          rol: u.rol || 'paciente',
          activo: !!u.activo,
        });
      } catch (e) {
        setError(extractErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, editing]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = { ...form };
      if (editing && !payload.password) delete payload.password;

      if (editing) {
        await adminUsersApi.update(id, payload);
      } else {
        await adminUsersApi.create(payload);
      }
      navigate('/admin/usuarios', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading size="lg" />;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{editing ? 'Editar usuario' : 'Nuevo usuario'}</h1>
          <div className="subtitle">
            {editing ? 'Modifica los datos del usuario.' : 'Crea un paciente o administrador.'}
          </div>
        </div>
        <button className="btn ghost" onClick={() => navigate(-1)} type="button">← Volver</button>
      </div>

      {error && <div className="alert error">{error}</div>}

      <form onSubmit={onSubmit}>
        <div className="card">
          <h3>Identificación</h3>
          <div className="row-2">
            <Input label="Cédula" value={form.cedula} onChange={(v) => set('cedula', v)} />
            <Input label="Correo" type="email" value={form.email} onChange={(v) => set('email', v)} />
          </div>
          <div className="row-2">
            <Input label="Nombres" value={form.nombres} onChange={(v) => set('nombres', v)} />
            <Input label="Apellidos" value={form.apellidos} onChange={(v) => set('apellidos', v)} />
          </div>
          <div className="row-2">
            <Input label="Fecha de nacimiento" type="date" value={form.fecha_nacimiento} onChange={(v) => set('fecha_nacimiento', v)} />
            <ChipsSelect
              label="Sexo biológico"
              value={form.sexo_biologico}
              onChange={(v) => set('sexo_biologico', v)}
              options={['Femenino', 'Masculino']}
            />
          </div>
        </div>

        <div className="card">
          <h3>Contacto</h3>
          <Input label="Teléfono" value={form.telefono} onChange={(v) => set('telefono', v)} />
          <div className="row-2">
            <Input label="País" value={form.pais} onChange={(v) => set('pais', v)} />
            <Input label="Departamento" value={form.departamento} onChange={(v) => set('departamento', v)} />
          </div>
          <div className="row-2">
            <Input label="Ciudad" value={form.ciudad} onChange={(v) => set('ciudad', v)} />
            <Input label="Dirección" value={form.direccion} onChange={(v) => set('direccion', v)} />
          </div>
        </div>

        <div className="card">
          <h3>Acceso y rol</h3>
          <ChipsSelect
            label="Rol"
            value={form.rol}
            onChange={(v) => set('rol', v)}
            options={[
              { value: 'paciente', label: 'Paciente' },
              { value: 'administrador', label: 'Administrador' },
            ]}
          />
          <Toggle label="Usuario activo" value={form.activo} onChange={(v) => set('activo', v)} />
          <Input
            label={editing ? 'Nueva contraseña (opcional)' : 'Contraseña'}
            type="password"
            value={form.password}
            onChange={(v) => set('password', v)}
            helper={editing ? 'Déjalo vacío para no cambiarla.' : 'Mínimo 8 caracteres.'}
            autoComplete="new-password"
          />
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear usuario'}
          </button>
          <button className="btn ghost" type="button" onClick={() => navigate(-1)}>
            Cancelar
          </button>
        </div>
      </form>
    </>
  );
}
