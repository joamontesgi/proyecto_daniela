import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { measurementsApi } from '../../api/measurements';
import { adminHistoryApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading';
import { formatDate, IC_LABELS, yesNo } from '../../utils/format';

export default function MeasurementDetailPage({ asAdmin = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const useAdminEndpoint = asAdmin && isAdmin;

  const [m, setM] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = useAdminEndpoint
          ? await adminHistoryApi.show(id)
          : await measurementsApi.show(id);
        setM(data?.measurement || null);
      } catch (e) {
        setError(extractErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, useAdminEndpoint]);

  if (loading) return <Loading size="lg" />;
  if (error || !m) {
    return (
      <>
        <div className="page-header">
          <h1>Detalle</h1>
        </div>
        <div className="alert error">{error || 'No se pudo cargar la medición.'}</div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Medición #{m.id}</h1>
          <div className="subtitle">{formatDate(m.fecha_medicion)}</div>
        </div>
        <button className="btn ghost" onClick={() => navigate(-1)}>← Volver</button>
      </div>

      {m.user && (
        <div className="card">
          <div className="muted-title">Paciente</div>
          <div className="detail-row">
            <span className="lbl">Nombre</span>
            <span className="val">{m.user.nombres} {m.user.apellidos}</span>
          </div>
          <div className="detail-row">
            <span className="lbl">Cédula</span>
            <span className="val">{m.user.cedula}</span>
          </div>
          <div className="detail-row">
            <span className="lbl">Correo</span>
            <span className="val">{m.user.email}</span>
          </div>
        </div>
      )}

      <div className="card">
        <div className="muted-title">Resumen</div>
        <Row lbl="Clasificación IC" val={IC_LABELS[m.clasificacion_ic] || m.clasificacion_ic} />
        <Row lbl="EPS" val={m.eps || '—'} />
        <Row lbl="Edad" val={`${m.edad} (${m.rango_edad})`} />
        <Row lbl="Sexo" val={m.sexo_biologico} />
        <Row lbl="Grupo étnico" val={m.grupo_etnico} />
      </div>

      <div className="card">
        <div className="muted-title">Hábitos</div>
        <Row lbl="Fuma" val={yesNo(m.fumador)} />
        <Row lbl="Consume alcohol" val={yesNo(m.bebedor)} />
        <Row lbl="Actividad física" val={yesNo(m.actividad_fisica)} />
        <Row lbl="Hipertensión" val={yesNo(m.hipertension)} />
      </div>

      <div className="card">
        <div className="muted-title">Medidas</div>
        <Row lbl="Peso" val={`${m.peso_kg} kg`} />
        <Row lbl="Altura" val={`${m.altura_m} m`} />
        <Row lbl="IMC" val={String(m.imc ?? '—')} />
        <Row lbl="Frecuencia cardiaca" val={`${m.frecuencia_cardiaca} lpm`} />
        <Row lbl="Presión arterial" val={`${m.presion_sistolica}/${m.presion_diastolica} mmHg`} />
        <Row lbl="Saturación O₂" val={`${m.saturacion_oxigeno}%`} />
        <Row lbl="Colesterol" val={m.colesterol == null ? '—' : String(m.colesterol)} />
        <Row lbl="Glucosa" val={m.glucosa == null ? '—' : String(m.glucosa)} />
      </div>
    </>
  );
}

function Row({ lbl, val }) {
  return (
    <div className="detail-row">
      <span className="lbl">{lbl}</span>
      <span className="val">{val}</span>
    </div>
  );
}
