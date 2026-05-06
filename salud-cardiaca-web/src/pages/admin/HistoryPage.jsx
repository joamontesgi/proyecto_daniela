import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminHistoryApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { Input, ChipsSelect } from '../../components/Field';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/format';

export default function HistoryPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cedula, setCedula] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [clasif, setClasif] = useState('');

  const load = async (p = 1, override = {}) => {
    setLoading(true);
    try {
      const data = await adminHistoryApi.list({
        page: p,
        cedula: (override.cedula ?? cedula) || undefined,
        desde: (override.desde ?? desde) || undefined,
        hasta: (override.hasta ?? hasta) || undefined,
        clasificacion_ic: (override.clasif ?? clasif) || undefined,
      });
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

  useEffect(() => { load(1); }, []); // eslint-disable-line

  const onSearch = (e) => {
    e.preventDefault();
    load(1);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Histórico de mediciones</h1>
          <div className="subtitle">{total} medicione{total === 1 ? '' : 's'} registrada{total === 1 ? '' : 's'}</div>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <form className="card" onSubmit={onSearch}>
        <div className="row-2">
          <Input label="Cédula del paciente" value={cedula} onChange={setCedula} />
          <ChipsSelect
            label="Clasificación IC"
            value={clasif}
            onChange={(v) => { setClasif(v); load(1, { clasif: v }); }}
            options={[
              { value: '', label: 'Todas' },
              { value: 'A', label: 'A' },
              { value: 'B', label: 'B' },
              { value: 'C', label: 'C' },
              { value: 'D', label: 'D' },
            ]}
          />
        </div>
        <div className="row-2">
          <Input label="Desde" type="date" value={desde} onChange={setDesde} />
          <Input label="Hasta" type="date" value={hasta} onChange={setHasta} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" type="submit">Buscar</button>
          <button
            className="btn ghost"
            type="button"
            onClick={() => {
              setCedula(''); setDesde(''); setHasta(''); setClasif('');
              load(1, { cedula: '', desde: '', hasta: '', clasif: '' });
            }}
          >
            Limpiar
          </button>
        </div>
      </form>

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <div className="card empty">Sin resultados.</div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Paciente</th>
                  <th>Cédula</th>
                  <th>IC</th>
                  <th>Presión</th>
                  <th>FC</th>
                  <th>SpO₂</th>
                  <th>IMC</th>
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
                    <td><strong>{m.user ? `${m.user.nombres} ${m.user.apellidos}` : '—'}</strong></td>
                    <td>{m.user?.cedula || '—'}</td>
                    <td><span className="badge">IC {m.clasificacion_ic}</span></td>
                    <td>{m.presion_sistolica}/{m.presion_diastolica}</td>
                    <td>{m.frecuencia_cardiaca}</td>
                    <td>{m.saturacion_oxigeno}%</td>
                    <td>{m.imc ?? '—'}</td>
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
