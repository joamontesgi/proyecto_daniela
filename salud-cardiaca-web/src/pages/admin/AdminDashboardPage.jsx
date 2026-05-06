import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  adminHistoryApi,
  adminUsersApi,
  fetchAllPaginated,
} from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import Loading from '../../components/Loading';
import { formatDate, IC_LABELS, lastMonthsLabels, ymKey } from '../../utils/format';

const IC_COLORS = {
  A: '#2E7D32',
  B: '#1976D2',
  C: '#ED6C02',
  D: '#D32F2F',
};

export default function AdminDashboardPage() {
  const [users, setUsers] = useState([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [measurements, setMeasurements] = useState([]);
  const [measurementsTotal, setMeasurementsTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [u, m] = await Promise.all([
          fetchAllPaginated((p) => adminUsersApi.list({ page: p }), { maxPages: 10 }),
          fetchAllPaginated((p) => adminHistoryApi.list({ page: p }), { maxPages: 10 }),
        ]);
        setUsers(u.items);
        setUsersTotal(u.total);
        setMeasurements(m.items);
        setMeasurementsTotal(m.total);
      } catch (e) {
        setError(extractErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const pacientes = users.filter((u) => u.rol === 'paciente').length;
    const admins = users.filter((u) => u.rol === 'administrador').length;
    const activos = users.filter((u) => u.activo).length;

    const icCount = { A: 0, B: 0, C: 0, D: 0 };
    measurements.forEach((m) => {
      if (icCount[m.clasificacion_ic] !== undefined) icCount[m.clasificacion_ic]++;
    });
    const icData = Object.entries(icCount).map(([k, v]) => ({
      clasificacion: k,
      total: v,
      label: IC_LABELS[k],
    }));

    const months = lastMonthsLabels(6);
    const monthlyData = months.map((m) => {
      const items = measurements.filter((it) => ymKey(it.fecha_medicion) === m.key);
      return {
        mes: m.label,
        total: items.length,
        sistolica:
          items.length
            ? Math.round(items.reduce((s, it) => s + Number(it.presion_sistolica || 0), 0) / items.length)
            : null,
        diastolica:
          items.length
            ? Math.round(items.reduce((s, it) => s + Number(it.presion_diastolica || 0), 0) / items.length)
            : null,
      };
    });

    const sexoCount = { Femenino: 0, Masculino: 0 };
    measurements.forEach((m) => {
      if (sexoCount[m.sexo_biologico] !== undefined) sexoCount[m.sexo_biologico]++;
    });
    const sexoData = Object.entries(sexoCount).map(([k, v]) => ({
      name: k,
      value: v,
    }));

    const habitos = [
      { habito: 'Fuma', total: measurements.filter((m) => m.fumador).length },
      { habito: 'Alcohol', total: measurements.filter((m) => m.bebedor).length },
      { habito: 'Hipertensión', total: measurements.filter((m) => m.hipertension).length },
      { habito: 'Activ. física', total: measurements.filter((m) => m.actividad_fisica).length },
    ];

    const recent = [...measurements]
      .sort((a, b) => new Date(b.fecha_medicion) - new Date(a.fecha_medicion))
      .slice(0, 5);

    return { pacientes, admins, activos, icData, monthlyData, sexoData, habitos, recent };
  }, [users, measurements]);

  if (loading) return <Loading size="lg" />;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Panel de administración</h1>
          <div className="subtitle">Resumen global del sistema en tiempo real.</div>
        </div>
        <Link to="/admin/usuarios/nuevo" className="btn">＋ Nuevo usuario</Link>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="kpi-grid">
        <div className="kpi primary">
          <div className="kpi-label">Mediciones totales</div>
          <div className="kpi-value">{measurementsTotal}</div>
          <div className="kpi-trend">Mostrando primeras {measurements.length}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Pacientes</div>
          <div className="kpi-value">{stats.pacientes}</div>
          <div className="kpi-trend">{stats.activos} activos en total</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Administradores</div>
          <div className="kpi-value">{stats.admins}</div>
          <div className="kpi-trend">{usersTotal} usuarios totales</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Hipertensos detectados</div>
          <div className="kpi-value">{stats.habitos.find((h) => h.habito === 'Hipertensión')?.total || 0}</div>
          <div className="kpi-trend">en mediciones recientes</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card">
          <h3>Mediciones por mes</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={stats.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="mes" stroke="#6B7280" fontSize={12} />
                <YAxis stroke="#6B7280" fontSize={12} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="#D32F2F" strokeWidth={2.5} name="Mediciones" />
                <Line type="monotone" dataKey="sistolica" stroke="#1976D2" strokeWidth={2} name="Presión sist. media" />
                <Line type="monotone" dataKey="diastolica" stroke="#2E7D32" strokeWidth={2} name="Presión diast. media" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Distribución por sexo</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={stats.sexoData}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  label
                >
                  <Cell fill="#D32F2F" />
                  <Cell fill="#1976D2" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card">
          <h3>Clasificación de Insuficiencia Cardiaca</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={stats.icData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="clasificacion" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip
                  formatter={(value, _name, props) =>
                    [`${value} mediciones`, props.payload.label]
                  }
                />
                <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                  {stats.icData.map((d) => (
                    <Cell key={d.clasificacion} fill={IC_COLORS[d.clasificacion]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Hábitos / Comorbilidades</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={stats.habitos} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis type="number" stroke="#6B7280" />
                <YAxis dataKey="habito" type="category" stroke="#6B7280" width={100} />
                <Tooltip />
                <Bar dataKey="total" fill="#D32F2F" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <h2 className="section-title">Mediciones recientes</h2>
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
            </tr>
          </thead>
          <tbody>
            {stats.recent.length === 0 ? (
              <tr><td colSpan={6} className="empty">Sin registros.</td></tr>
            ) : stats.recent.map((m) => (
              <tr
                key={m.id}
                className="clickable"
                onClick={() => (window.location.href = `/admin/historico/${m.id}`)}
              >
                <td>{formatDate(m.fecha_medicion)}</td>
                <td>{m.user ? `${m.user.nombres} ${m.user.apellidos}` : '—'}</td>
                <td>{m.user?.cedula || '—'}</td>
                <td><span className="badge">IC {m.clasificacion_ic}</span></td>
                <td>{m.presion_sistolica}/{m.presion_diastolica}</td>
                <td>{m.frecuencia_cardiaca}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
