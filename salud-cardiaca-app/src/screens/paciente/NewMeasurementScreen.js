import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Switch from '../../components/Switch';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { measurementsApi } from '../../api/measurements';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { colors, fontSize, spacing } from '../../theme/colors';
import { todayIso } from '../../utils/format';

const ETHNIC_GROUPS = [
  'Indigena',
  'Afrocolombiano',
  'Raizal',
  'Palenquero',
  'Gitano',
  'Ninguno',
];

const IC_OPTIONS = [
  { value: 'A', label: 'A' },
  { value: 'B', label: 'B' },
  { value: 'C', label: 'C' },
  { value: 'D', label: 'D' },
];

function calcularEdad(fechaIso) {
  if (!fechaIso) return '';
  const d = new Date(fechaIso);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  let edad = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) edad--;
  return edad > 0 && edad <= 100 ? String(edad) : '';
}

export default function NewMeasurementScreen({ navigation }) {
  const { user } = useAuth();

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
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async () => {
    const payload = {
      edad: Number(form.edad),
      sexo_biologico: form.sexo_biologico,
      grupo_etnico: form.grupo_etnico,
      clasificacion_ic: form.clasificacion_ic,
      eps: form.eps || null,
      fumador: !!form.fumador,
      bebedor: !!form.bebedor,
      actividad_fisica: !!form.actividad_fisica,
      hipertension: !!form.hipertension,
      peso_kg: Number(form.peso_kg),
      altura_m: Number(form.altura_m),
      frecuencia_cardiaca: Number(form.frecuencia_cardiaca),
      presion_sistolica: Number(form.presion_sistolica),
      presion_diastolica: Number(form.presion_diastolica),
      saturacion_oxigeno: Number(form.saturacion_oxigeno),
      colesterol: form.colesterol === '' ? null : Number(form.colesterol),
      glucosa: form.glucosa === '' ? null : Number(form.glucosa),
      fecha_medicion: form.fecha_medicion,
    };

    setLoading(true);
    try {
      await measurementsApi.create(payload);
      Alert.alert('Listo', 'Medición registrada correctamente.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Error', extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Header title="Nueva medición" subtitle="Completa los campos de tu chequeo." />

      <Card>
        <Text style={styles.section}>Datos demográficos</Text>
        <Input
          label="Edad (años)"
          value={form.edad}
          onChangeText={(v) => set('edad', v)}
          keyboardType="numeric"
        />
        <Select
          label="Sexo biológico"
          value={form.sexo_biologico}
          onChange={(v) => set('sexo_biologico', v)}
          options={['Femenino', 'Masculino']}
        />
        <Select
          label="Grupo étnico"
          value={form.grupo_etnico}
          onChange={(v) => set('grupo_etnico', v)}
          options={ETHNIC_GROUPS}
        />
      </Card>

      <Card>
        <Text style={styles.section}>Clínicos</Text>
        <Select
          label="Clasificación IC"
          value={form.clasificacion_ic}
          onChange={(v) => set('clasificacion_ic', v)}
          options={IC_OPTIONS}
          helper="A: riesgo · B: pre-IC · C: sintomática · D: avanzada"
        />
        <Input
          label="EPS (opcional)"
          value={form.eps}
          onChangeText={(v) => set('eps', v)}
          autoCapitalize="words"
        />
      </Card>

      <Card>
        <Text style={styles.section}>Hábitos / Comorbilidades</Text>
        <Switch label="¿Fuma?" value={form.fumador} onValueChange={(v) => set('fumador', v)} />
        <Switch label="¿Consume alcohol?" value={form.bebedor} onValueChange={(v) => set('bebedor', v)} />
        <Switch label="¿Realiza actividad física?" value={form.actividad_fisica} onValueChange={(v) => set('actividad_fisica', v)} />
        <Switch label="¿Hipertensión?" value={form.hipertension} onValueChange={(v) => set('hipertension', v)} />
      </Card>

      <Card>
        <Text style={styles.section}>Medidas</Text>
        <Input label="Peso (kg)" value={form.peso_kg} onChangeText={(v) => set('peso_kg', v)} keyboardType="decimal-pad" />
        <Input label="Altura (m)" value={form.altura_m} onChangeText={(v) => set('altura_m', v)} keyboardType="decimal-pad" helper="Ej. 1.65" />
        <Input label="Frecuencia cardiaca (lpm)" value={form.frecuencia_cardiaca} onChangeText={(v) => set('frecuencia_cardiaca', v)} keyboardType="numeric" />
        <View style={styles.row2}>
          <View style={{ flex: 1, marginRight: 6 }}>
            <Input label="Sistólica (mmHg)" value={form.presion_sistolica} onChangeText={(v) => set('presion_sistolica', v)} keyboardType="numeric" />
          </View>
          <View style={{ flex: 1, marginLeft: 6 }}>
            <Input label="Diastólica (mmHg)" value={form.presion_diastolica} onChangeText={(v) => set('presion_diastolica', v)} keyboardType="numeric" />
          </View>
        </View>
        <Input label="Saturación O₂ (%)" value={form.saturacion_oxigeno} onChangeText={(v) => set('saturacion_oxigeno', v)} keyboardType="numeric" />
        <Input label="Colesterol (opcional)" value={form.colesterol} onChangeText={(v) => set('colesterol', v)} keyboardType="decimal-pad" />
        <Input label="Glucosa (opcional)" value={form.glucosa} onChangeText={(v) => set('glucosa', v)} keyboardType="decimal-pad" />
        <Input
          label="Fecha de medición"
          value={form.fecha_medicion}
          onChangeText={(v) => set('fecha_medicion', v)}
          helper="Formato: AAAA-MM-DD"
        />
      </Card>

      <Button title="Guardar medición" onPress={onSubmit} loading={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  row2: { flexDirection: 'row' },
});
