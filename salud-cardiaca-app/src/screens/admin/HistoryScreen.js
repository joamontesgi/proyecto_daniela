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
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import { adminHistoryApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { colors, fontSize, spacing } from '../../theme/colors';
import { formatDate } from '../../utils/format';

export default function HistoryScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [cedula, setCedula] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [clasif, setClasif] = useState('');

  const load = useCallback(
    async (p = 1, append = false) => {
      try {
        setError(null);
        const data = await adminHistoryApi.list({
          page: p,
          cedula: cedula || undefined,
          desde: desde || undefined,
          hasta: hasta || undefined,
          clasificacion_ic: clasif || undefined,
        });
        setLastPage(data?.last_page || 1);
        setPage(data?.current_page || 1);
        setItems((prev) => (append ? [...prev, ...(data?.data || [])] : data?.data || []));
      } catch (e) {
        setError(extractErrorMessage(e));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [cedula, desde, hasta, clasif],
  );

  useEffect(() => {
    setLoading(true);
    load(1);
  }, [clasif]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSearch = () => {
    setLoading(true);
    load(1);
  };

  const onRefresh = () => {
    setRefreshing(true);
    load(1);
  };

  const onEnd = () => {
    if (page < lastPage && !loading) load(page + 1, true);
  };

  const renderItem = ({ item }) => (
    <Card
      onPress={() =>
        navigation.navigate('HistoryDetail', { id: item.id, asAdmin: true })
      }
    >
      <View style={styles.rowTop}>
        <Text style={styles.date}>{formatDate(item.fecha_medicion)}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>IC {item.clasificacion_ic}</Text>
        </View>
      </View>
      {item.user ? (
        <Text style={styles.name}>
          {item.user.nombres} {item.user.apellidos} · CC {item.user.cedula}
        </Text>
      ) : null}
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
        <Header title="Histórico de mediciones" />

        <Input label="Cédula del paciente" value={cedula} onChangeText={setCedula} keyboardType="numeric" />
        <View style={styles.row2}>
          <View style={{ flex: 1, marginRight: 6 }}>
            <Input label="Desde" value={desde} onChangeText={setDesde} placeholder="YYYY-MM-DD" />
          </View>
          <View style={{ flex: 1, marginLeft: 6 }}>
            <Input label="Hasta" value={hasta} onChangeText={setHasta} placeholder="YYYY-MM-DD" />
          </View>
        </View>
        <Select
          label="Clasificación IC"
          value={clasif}
          onChange={setClasif}
          options={[
            { value: '', label: 'Todas' },
            { value: 'A', label: 'A' },
            { value: 'B', label: 'B' },
            { value: 'C', label: 'C' },
            { value: 'D', label: 'D' },
          ]}
        />
        <Button title="Buscar" variant="outline" onPress={onSearch} />

        <View style={{ height: spacing.md }} />
        {loading && items.length === 0 ? (
          <ActivityIndicator color={colors.primary} />
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <FlatList
          data={items}
          keyExtractor={(it) => String(it.id)}
          renderItem={renderItem}
          onEndReached={onEnd}
          onEndReachedThreshold={0.5}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            !loading ? <Text style={styles.empty}>Sin resultados.</Text> : null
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
  row2: { flexDirection: 'row' },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  date: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
  name: { color: colors.textMuted, fontSize: fontSize.sm, marginBottom: 8 },
  badge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { color: colors.primaryDark, fontWeight: '700', fontSize: fontSize.xs },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metric: { alignItems: 'center', flex: 1 },
  metricLabel: { color: colors.textMuted, fontSize: fontSize.xs },
  metricValue: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  error: { color: colors.danger, marginBottom: spacing.md },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
