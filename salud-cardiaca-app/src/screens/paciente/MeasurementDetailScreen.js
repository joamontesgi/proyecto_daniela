import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Card from '../../components/Card';
import { measurementsApi } from '../../api/measurements';
import { adminHistoryApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { colors, fontSize, spacing } from '../../theme/colors';
import { formatDate, IC_LABELS, yesNo } from '../../utils/format';

export default function MeasurementDetailScreen({ route }) {
  const { id, asAdmin } = route.params || {};
  const { isAdmin } = useAuth();
  const [m, setM] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data =
          asAdmin && isAdmin
            ? await adminHistoryApi.show(id)
            : await measurementsApi.show(id);
        setM(data?.measurement || null);
      } catch (e) {
        setError(extractErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, asAdmin, isAdmin]);

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  if (error || !m) {
    return (
      <Screen>
        <Header title="Detalle" />
        <Text style={styles.error}>{error || 'No se pudo cargar la medición.'}</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header
        title={`Medición #${m.id}`}
        subtitle={formatDate(m.fecha_medicion)}
      />

      {m.user ? (
        <Card>
          <Text style={styles.section}>Paciente</Text>
          <Row label="Nombres" value={`${m.user.nombres || ''} ${m.user.apellidos || ''}`.trim()} />
          <Row label="Cédula" value={m.user.cedula} />
          <Row label="Correo" value={m.user.email} />
        </Card>
      ) : null}

      <Card>
        <Text style={styles.section}>Resumen</Text>
        <Row label="Clasificación IC" value={IC_LABELS[m.clasificacion_ic] || m.clasificacion_ic} />
        <Row label="EPS" value={m.eps || '—'} />
        <Row label="Edad" value={`${m.edad} (${m.rango_edad})`} />
        <Row label="Sexo" value={m.sexo_biologico} />
        <Row label="Grupo étnico" value={m.grupo_etnico} />
      </Card>

      <Card>
        <Text style={styles.section}>Hábitos</Text>
        <Row label="Fumador" value={yesNo(m.fumador)} />
        <Row label="Consume alcohol" value={yesNo(m.bebedor)} />
        <Row label="Actividad física" value={yesNo(m.actividad_fisica)} />
        <Row label="Hipertensión" value={yesNo(m.hipertension)} />
      </Card>

      <Card>
        <Text style={styles.section}>Medidas</Text>
        <Row label="Peso" value={`${m.peso_kg} kg`} />
        <Row label="Altura" value={`${m.altura_m} m`} />
        <Row label="IMC" value={String(m.imc ?? '—')} />
        <Row label="Frecuencia cardiaca" value={`${m.frecuencia_cardiaca} lpm`} />
        <Row label="Presión arterial" value={`${m.presion_sistolica}/${m.presion_diastolica} mmHg`} />
        <Row label="Saturación O₂" value={`${m.saturacion_oxigeno}%`} />
        <Row label="Colesterol" value={m.colesterol == null ? '—' : String(m.colesterol)} />
        <Row label="Glucosa" value={m.glucosa == null ? '—' : String(m.glucosa)} />
      </Card>
    </Screen>
  );
}

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLabel: { color: colors.textMuted, fontSize: fontSize.sm, flex: 1 },
  rowValue: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  error: { color: colors.danger, marginTop: spacing.md },
});
