import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Mi perfil</h1>
          <div className="subtitle">{user.email}</div>
        </div>
        <button className="btn danger" onClick={logout}>Cerrar sesión</button>
      </div>

      <div className="card">
        <div className="muted-title">Identificación</div>
        <Row lbl="Cédula" val={user.cedula} />
        <Row lbl="Nombres" val={user.nombres} />
        <Row lbl="Apellidos" val={user.apellidos} />
        <Row lbl="Fecha de nacimiento" val={formatDate(user.fecha_nacimiento)} />
        <Row lbl="Sexo biológico" val={user.sexo_biologico} />
      </div>

      <div className="card">
        <div className="muted-title">Contacto</div>
        <Row lbl="Teléfono" val={user.telefono} />
        <Row lbl="País" val={user.pais} />
        <Row lbl="Departamento" val={user.departamento} />
        <Row lbl="Ciudad" val={user.ciudad} />
        <Row lbl="Dirección" val={user.direccion} />
      </div>

      <div className="card">
        <div className="muted-title">Cuenta</div>
        <Row lbl="Rol" val={user.rol} />
        <Row lbl="Estado" val={user.activo ? 'Activo' : 'Inactivo'} />
      </div>
    </>
  );
}

function Row({ lbl, val }) {
  return (
    <div className="detail-row">
      <span className="lbl">{lbl}</span>
      <span className="val">{val || '—'}</span>
    </div>
  );
}
