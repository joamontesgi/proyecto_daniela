import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { measurementsApi } from '../../api/measurements';
import { extractErrorMessage } from '../../api/client';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/format';

export default function MyMeasurementsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async (p) => {
    setLoading(true);
    try {
      const data = await measurementsApi.list(p);
      setItems(data?.data || []);
      setPage(data?.current_page || 1);
      setLastPage(data?.last_page || 1);
      setTotal(data?.total || 0);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Mis mediciones</h1>
          <div className="subtitle">{total} registro{total === 1 ? '' : 's'}</div>
        </div>
        <Link to="/mediciones/nueva" className="btn">＋ Nueva medición</Link>
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <div className="card empty">No tienes mediciones registradas.</div>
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
                {items.map((it) => (
                  <tr
                    key={it.id}
                    className="clickable"
                    onClick={() => navigate(`/mediciones/${it.id}`)}
                  >
                    <td>{formatDate(it.fecha_medicion)}</td>
                    <td><span className="badge">IC {it.clasificacion_ic}</span></td>
                    <td>{it.presion_sistolica}/{it.presion_diastolica}</td>
                    <td>{it.frecuencia_cardiaca}</td>
                    <td>{it.saturacion_oxigeno}%</td>
                    <td>{it.imc ?? '—'}</td>
                    <td>{it.peso_kg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {lastPage > 1 && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
              <button
                className="btn ghost sm"
                disabled={page === 1}
                onClick={() => load(page - 1)}
              >
                ← Anterior
              </button>
              <span style={{ alignSelf: 'center', color: 'var(--muted)' }}>
                Página {page} de {lastPage}
              </span>
              <button
                className="btn ghost sm"
                disabled={page === lastPage}
                onClick={() => load(page + 1)}
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
