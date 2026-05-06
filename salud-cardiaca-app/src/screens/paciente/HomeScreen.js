import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { measurementsApi } from '../../api/measurements';
import { extractErrorMessage } from '../../api/client';
import { colors, fontSize, spacing } from '../../theme/colors';
import { formatDate, IC_LABELS } from '../../utils/format';

export default function PacienteHomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [last, setLast] = useState(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await measurementsApi.list(1);
      setLast(data?.data?.[0] || null);
      setTotal(data?.total || 0);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  return (
    <Screen
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Header
        title={`Hola, ${user?.nombres?.split(' ')[0] || 'Paciente'}`}
        subtitle="Tu salud cardiaca, en un solo lugar."
      />

      <Card>
        <Text style={styles.cardTitle}>Resumen</Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <View>
            <Row label="Total de mediciones" value={String(total)} />
            <Row
              label="Última medición"
              value={last ? formatDate(last.fecha_medicion) : '—'}
            />
            {last ? (
              <>
                <Row
                  label="Clasificación IC"
                  value={IC_LABELS[last.clasificacion_ic] || last.clasificacion_ic}
                />
                <Row
                  label="Presión"
                  value={`${last.presion_sistolica}/${last.presion_diastolica} mmHg`}
                />
                <Row
                  label="Frecuencia cardiaca"
                  value={`${last.frecuencia_cardiaca} lpm`}
                />
                <Row label="IMC" value={String(last.imc ?? '—')} />
              </>
            ) : null}
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>
        )}
      </Card>

      <Button
        title="Registrar nueva medición"
        icon="＋"
        onPress={() => navigation.navigate('NewMeasurement')}
      />
      <View style={{ height: spacing.sm }} />
      <Button
        title="Ver mis mediciones"
        variant="outline"
        onPress={() => navigation.navigate('MeasurementsList')}
      />
      <View style={{ height: spacing.sm }} />
      <Button
        title="Mi perfil"
        variant="ghost"
        onPress={() => navigation.navigate('Profile')}
      />
      <View style={{ height: spacing.sm }} />
      <Button title="Cerrar sesión" variant="danger" onPress={logout} />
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
  cardTitle: {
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
  rowLabel: { color: colors.textMuted, fontSize: fontSize.sm },
  rowValue: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600' },
  errorText: {
    color: colors.danger,
    marginTop: spacing.sm,
    fontSize: fontSize.sm,
  },
});
