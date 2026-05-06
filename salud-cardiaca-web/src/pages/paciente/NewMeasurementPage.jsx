import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { measurementsApi } from '../../api/measurements';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Input, ChipsSelect, Toggle } from '../../components/Field';
import { calcularEdad, todayIso } from '../../utils/format';

const ETHNIC_GROUPS = [
  'Indigena', 'Afrocolombiano', 'Raizal', 'Palenquero', 'Gitano', 'Ninguno',
];
const IC_OPTIONS = ['A', 'B', 'C', 'D'];

export default function NewMeasurementPage() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [form, setForm] = useState({
    edad: calcularEdad(user?.fecha_nacimiento),
    sexo_biologico: user?.sexo_biologico || 'Femenino',
    grupo_etnico: 'Ninguno',
    clasificacion_ic: 'A',
    eps: '',
    fumador: false,
    bebedor: false,
    actividad_fisica: false,
    hipertension: false,
    peso_kg: '',
    altura_m: '',
    frecuencia_cardiaca: '',
    presion_sistolica: '',
    presion_diastolica: '',
    saturacion_oxigeno: '',
    colesterol: '',
    glucosa: '',
    fecha_medicion: todayIso(),
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const payload = {
      ...form,
      edad: Number(form.edad),
      peso_kg: Number(form.peso_kg),
      altura_m: Number(form.altura_m),
      frecuencia_cardiaca: Number(form.frecuencia_cardiaca),
      presion_sistolica: Number(form.presion_sistolica),
      presion_diastolica: Number(form.presion_diastolica),
      saturacion_oxigeno: Number(form.saturacion_oxigeno),
      colesterol: form.colesterol === '' ? null : Number(form.colesterol),
      glucosa: form.glucosa === '' ? null : Number(form.glucosa),
      eps: form.eps || null,
    };

    setLoading(true);
    try {
      await measurementsApi.create(payload);
      navigate(isAdmin ? '/admin/historico' : '/mediciones', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Nueva medición</h1>
          <div className="subtitle">Registra los valores de tu chequeo cardiovascular.</div>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <form onSubmit={onSubmit}>
        <div className="card">
          <h3>Datos demográficos</h3>
          <div className="row-3">
            <Input
              label="Edad"
              type="number"
              value={form.edad}
              onChange={(v) => set('edad', v)}
              min={1} max={100}
            />
            <ChipsSelect
              label="Sexo biológico"
              value={form.sexo_biologico}
              onChange={(v) => set('sexo_biologico', v)}
              options={['Femenino', 'Masculino']}
            />
            <ChipsSelect
              label="Grupo étnico"
              value={form.grupo_etnico}
              onChange={(v) => set('grupo_etnico', v)}
              options={ETHNIC_GROUPS}
            />
          </div>
        </div>

        <div className="card">
          <h3>Clínicos</h3>
          <ChipsSelect
            label="Clasificación IC"
            value={form.clasificacion_ic}
            onChange={(v) => set('clasificacion_ic', v)}
            options={IC_OPTIONS}
            helper="A: riesgo · B: pre-IC · C: sintomática · D: avanzada"
          />
          <Input label="EPS (opcional)" value={form.eps} onChange={(v) => set('eps', v)} />
        </div>

        <div className="card">
          <h3>Hábitos / Comorbilidades</h3>
          <Toggle label="¿Fuma?" value={form.fumador} onChange={(v) => set('fumador', v)} />
          <Toggle label="¿Consume alcohol?" value={form.bebedor} onChange={(v) => set('bebedor', v)} />
          <Toggle label="¿Realiza actividad física?" value={form.actividad_fisica} onChange={(v) => set('actividad_fisica', v)} />
          <Toggle label="¿Hipertensión?" value={form.hipertension} onChange={(v) => set('hipertension', v)} />
        </div>

        <div className="card">
          <h3>Medidas</h3>
          <div className="row-2">
            <Input label="Peso (kg)" type="number" step="0.1" value={form.peso_kg} onChange={(v) => set('peso_kg', v)} />
            <Input label="Altura (m)" type="number" step="0.01" value={form.altura_m} onChange={(v) => set('altura_m', v)} helper="Ej. 1.65" />
          </div>
          <Input label="Frecuencia cardiaca (lpm)" type="number" value={form.frecuencia_cardiaca} onChange={(v) => set('frecuencia_cardiaca', v)} />
          <div className="row-2">
            <Input label="Presión sistólica (mmHg)" type="number" value={form.presion_sistolica} onChange={(v) => set('presion_sistolica', v)} />
            <Input label="Presión diastólica (mmHg)" type="number" value={form.presion_diastolica} onChange={(v) => set('presion_diastolica', v)} />
          </div>
          <Input label="Saturación O₂ (%)" type="number" value={form.saturacion_oxigeno} onChange={(v) => set('saturacion_oxigeno', v)} />
          <div className="row-2">
            <Input label="Colesterol (opcional)" type="number" step="0.1" value={form.colesterol} onChange={(v) => set('colesterol', v)} />
            <Input label="Glucosa (opcional)" type="number" step="0.1" value={form.glucosa} onChange={(v) => set('glucosa', v)} />
          </div>
          <Input
            label="Fecha de medición"
            type="date"
            value={form.fecha_medicion}
            onChange={(v) => set('fecha_medicion', v)}
          />
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <button className="btn" disabled={loading} type="submit">
            {loading ? 'Guardando…' : 'Guardar medición'}
          </button>
          <button type="button" className="btn ghost" onClick={() => navigate(-1)}>
            Cancelar
          </button>
        </div>
      </form>
    </>
  );
}
