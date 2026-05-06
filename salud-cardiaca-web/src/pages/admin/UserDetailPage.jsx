import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminUsersApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/format';

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: me } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await adminUsersApi.show(id);
        setUser(data?.user || null);
      } catch (e) {
        setError(extractErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const onDelete = async () => {
    if (!window.confirm(`¿Eliminar a ${user.nombres} ${user.apellidos}? Esta acción no se puede deshacer.`)) return;
    setDeleting(true);
    try {
      await adminUsersApi.destroy(id);
      navigate('/admin/usuarios', { replace: true });
    } catch (e) {
      alert(extractErrorMessage(e));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading size="lg" />;
  if (error || !user) {
    return (
      <>
        <div className="page-header"><h1>Usuario</h1></div>
        <div className="alert error">{error || 'No se pudo cargar el usuario.'}</div>
      </>
    );
  }

  const isMe = me?.id === user.id;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{user.nombres} {user.apellidos}</h1>
          <div className="subtitle">
            <span className={`badge ${user.rol === 'administrador' ? '' : 'blue'}`}>
              {user.rol}
            </span>{' '}
            <span className={`badge ${user.activo ? 'green' : 'gray'}`}>
              {user.activo ? 'Activo' : 'Inactivo'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {user.rol === 'paciente' && (
            <Link to={`/admin/usuarios/${user.id}/mediciones`} className="btn outline">
              Ver mediciones
            </Link>
          )}
          <Link to={`/admin/usuarios/${user.id}/editar`} className="btn">Editar</Link>
          {!isMe && (
            <button className="btn danger" onClick={onDelete} disabled={deleting}>
              {deleting ? 'Eliminando…' : 'Eliminar'}
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="muted-title">Identificación</div>
        <Row lbl="Cédula" val={user.cedula} />
        <Row lbl="Correo" val={user.email} />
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

      {isMe && (
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>
          No puedes eliminar tu propio usuario.
        </p>
      )}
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
