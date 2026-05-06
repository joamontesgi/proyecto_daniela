import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminHistoryApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/format';

export default function UserMeasurementsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const data = await adminHistoryApi.porUsuario(id, p);
      setUser(data?.user || null);
      const ms = data?.measurements;
      setItems(ms?.data || []);
      setPage(ms?.current_page || 1);
      setLastPage(ms?.last_page || 1);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); }, [id]); // eslint-disable-line

  if (loading) return <Loading size="lg" />;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{user ? `${user.nombres} ${user.apellidos}` : 'Mediciones'}</h1>
          {user && <div className="subtitle">CC {user.cedula} · {user.email}</div>}
        </div>
        <button className="btn ghost" onClick={() => navigate(-1)}>← Volver</button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {items.length === 0 ? (
        <div className="card empty">Este paciente no tiene mediciones aún.</div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>IC</th>
                  <th>Presión</th>
                  <th>FC</th>
                  <th>SpO₂</th>
                  <th>IMC</th>
                  <th>Peso</th>
                </tr>
              </thead>
              <tbody>
                {items.map((m) => (
                  <tr
                    key={m.id}
                    className="clickable"
                    onClick={() => navigate(`/admin/historico/${m.id}`)}
                  >
                    <td>{formatDate(m.fecha_medicion)}</td>
                    <td><span className="badge">IC {m.clasificacion_ic}</span></td>
                    <td>{m.presion_sistolica}/{m.presion_diastolica}</td>
                    <td>{m.frecuencia_cardiaca}</td>
                    <td>{m.saturacion_oxigeno}%</td>
                    <td>{m.imc ?? '—'}</td>
                    <td>{m.peso_kg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {lastPage > 1 && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
              <button className="btn ghost sm" disabled={page === 1} onClick={() => load(page - 1)}>← Anterior</button>
              <span style={{ alignSelf: 'center', color: 'var(--muted)' }}>
                Página {page} de {lastPage}
              </span>
              <button className="btn ghost sm" disabled={page === lastPage} onClick={() => load(page + 1)}>Siguiente →</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
