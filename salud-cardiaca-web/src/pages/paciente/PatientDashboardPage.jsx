import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { measurementsApi } from '../../api/measurements';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading';
import { formatDate, IC_LABELS, lastMonthsLabels, ymKey } from '../../utils/format';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function PatientDashboardPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const all = [];
        let page = 1;
        let last = 1;
        let totalAll = 0;
        do {
          const data = await measurementsApi.list(page);
          last = data?.last_page || 1;
          totalAll = data?.total || 0;
          all.push(...(data?.data || []));
          page++;
          if (page > 5) break;
        } while (page <= last);
        setItems(all);
        setTotal(totalAll);
      } catch (e) {
        setError(extractErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Loading size="lg" />;

  const last = items[0];
  const monthsLabels = lastMonthsLabels(6);
  const presionData = monthsLabels.map((m) => {
    const inMonth = items.filter((it) => ymKey(it.fecha_medicion) === m.key);
    const avg = (key) => {
      if (!inMonth.length) return null;
      return Math.round(
        inMonth.reduce((s, it) => s + Number(it[key] || 0), 0) / inMonth.length,
      );
    };
    return {
      mes: m.label,
      sistolica: avg('presion_sistolica'),
      diastolica: avg('presion_diastolica'),
      fc: avg('frecuencia_cardiaca'),
    };
  });

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Hola, {user?.nombres?.split(' ')[0]}</h1>
          <div className="subtitle">Resumen de tu salud cardiaca.</div>
        </div>
        <Link to="/mediciones/nueva" className="btn">＋ Nueva medición</Link>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="kpi-grid">
        <div className="kpi primary">
          <div className="kpi-label">Total mediciones</div>
          <div className="kpi-value">{total}</div>
          <div className="kpi-trend">Histórico completo</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Última medición</div>
          <div className="kpi-value">
            {last ? formatDate(last.fecha_medicion) : '—'}
          </div>
          <div className="kpi-trend">
            {last ? IC_LABELS[last.clasificacion_ic] : 'Sin registros'}
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Presión arterial</div>
          <div className="kpi-value">
            {last ? `${last.presion_sistolica}/${last.presion_diastolica}` : '—'}
          </div>
          <div className="kpi-trend">mmHg</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Frecuencia cardiaca</div>
          <div className="kpi-value">
            {last ? `${last.frecuencia_cardiaca}` : '—'}
          </div>
          <div className="kpi-trend">latidos por minuto</div>
        </div>
      </div>

      <div className="card">
        <h3>Tendencia (últimos 6 meses)</h3>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <LineChart data={presionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="mes" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="sistolica" stroke="#D32F2F" strokeWidth={2} name="Sistólica" />
              <Line type="monotone" dataKey="diastolica" stroke="#1976D2" strokeWidth={2} name="Diastólica" />
              <Line type="monotone" dataKey="fc" stroke="#2E7D32" strokeWidth={2} name="FC" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <h2 className="section-title">Últimas mediciones</h2>
      {items.length === 0 ? (
        <div className="card empty">
          Aún no tienes mediciones. <Link to="/mediciones/nueva">Registra la primera</Link>.
        </div>
      ) : (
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
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 10).map((it) => (
                <tr
                  key={it.id}
                  className="clickable"
                  onClick={() => (window.location.href = `/mediciones/${it.id}`)}
                >
                  <td>{formatDate(it.fecha_medicion)}</td>
                  <td><span className="badge">IC {it.clasificacion_ic}</span></td>
                  <td>{it.presion_sistolica}/{it.presion_diastolica}</td>
                  <td>{it.frecuencia_cardiaca}</td>
                  <td>{it.saturacion_oxigeno}%</td>
                  <td>{it.imc ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
