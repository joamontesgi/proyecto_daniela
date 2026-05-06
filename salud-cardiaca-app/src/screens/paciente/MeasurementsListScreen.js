import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Card from '../../components/Card';
import { measurementsApi } from '../../api/measurements';
import { extractErrorMessage } from '../../api/client';
import { colors, fontSize, spacing } from '../../theme/colors';
import { formatDate, IC_LABELS } from '../../utils/format';

export default function MeasurementsListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (p = 1, append = false) => {
    try {
      setError(null);
      const data = await measurementsApi.list(p);
      setLastPage(data?.last_page || 1);
      setPage(data?.current_page || 1);
      setItems((prev) => (append ? [...prev, ...(data?.data || [])] : data?.data || []));
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(1);
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load(1);
  };

  const onEnd = () => {
    if (page < lastPage && !loading) {
      load(page + 1, true);
    }
  };

  const renderItem = ({ item }) => (
    <Card onPress={() => navigation.navigate('MeasurementDetail', { id: item.id })}>
      <View style={styles.rowTop}>
        <Text style={styles.date}>{formatDate(item.fecha_medicion)}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>IC {item.clasificacion_ic}</Text>
        </View>
      </View>
      <Text style={styles.label}>
        {IC_LABELS[item.clasificacion_ic] || ''}
      </Text>
      <View style={styles.metricsRow}>
        <Metric label="Presión" value={`${item.presion_sistolica}/${item.presion_diastolica}`} />
        <Metric label="FC" value={`${item.frecuencia_cardiaca}`} />
        <Metric label="SpO₂" value={`${item.saturacion_oxigeno}%`} />
        <Metric label="IMC" value={String(item.imc ?? '—')} />
      </View>
    </Card>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Screen scroll={false}>
        <Header title="Mis mediciones" subtitle="Histórico ordenado por fecha." />
        {loading && items.length === 0 ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <FlatList
          data={items}
          keyExtractor={(it) => String(it.id)}
          renderItem={renderItem}
          onEndReached={onEnd}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.empty}>Aún no tienes mediciones registradas.</Text>
            ) : null
          }
          showsVerticalScrollIndicator={false}
        />
      </Screen>
    </View>
  );
}

function Metric({ label, value }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  date: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { color: colors.primaryDark, fontWeight: '700', fontSize: fontSize.xs },
  label: { color: colors.textMuted, fontSize: fontSize.sm, marginBottom: spacing.sm },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metric: { alignItems: 'center', flex: 1 },
  metricLabel: { color: colors.textMuted, fontSize: fontSize.xs },
  metricValue: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  error: { color: colors.danger, marginBottom: spacing.md },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
