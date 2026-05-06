import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import { adminUsersApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { colors, fontSize, spacing } from '../../theme/colors';

export default function UsersListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [q, setQ] = useState('');
  const [rol, setRol] = useState('');

  const load = useCallback(
    async (p = 1, append = false) => {
      try {
        setError(null);
        const data = await adminUsersApi.list({
          page: p,
          rol: rol || undefined,
          q: q || undefined,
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
    [q, rol],
  );

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load(1);
    }, [load]),
  );

  useEffect(() => {
    setLoading(true);
    load(1);
  }, [rol]); // eslint-disable-line react-hooks/exhaustive-deps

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
    <Card onPress={() => navigation.navigate('UserDetail', { id: item.id })}>
      <View style={styles.rowTop}>
        <Text style={styles.name}>
          {item.nombres} {item.apellidos}
        </Text>
        <View
          style={[
            styles.badge,
            item.rol === 'administrador' ? styles.badgeAdmin : styles.badgePac,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              item.rol === 'administrador' ? styles.badgeAdminText : styles.badgePacText,
            ]}
          >
            {item.rol}
          </Text>
        </View>
      </View>
      <Text style={styles.muted}>CC {item.cedula} · {item.email}</Text>
      <Text style={styles.muted}>
        {item.ciudad}{item.departamento ? `, ${item.departamento}` : ''} · {item.activo ? 'Activo' : 'Inactivo'}
      </Text>
    </Card>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Screen scroll={false}>
        <Header
          title="Usuarios"
          right={
            <Button
              title="＋ Nuevo"
              onPress={() => navigation.navigate('UserForm')}
              style={{ paddingHorizontal: 14 }}
            />
          }
        />

        <Input
          label="Buscar"
          value={q}
          onChangeText={setQ}
          placeholder="nombre, apellido, cédula o correo"
        />
        <Select
          label="Rol"
          value={rol}
          onChange={setRol}
          options={[
            { value: '', label: 'Todos' },
            { value: 'paciente', label: 'Pacientes' },
            { value: 'administrador', label: 'Administradores' },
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
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.empty}>Sin resultados.</Text>
            ) : null
          }
          showsVerticalScrollIndicator={false}
        />
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: { fontSize: fontSize.md, fontWeight: '700', color: colors.text, flex: 1 },
  muted: { color: colors.textMuted, fontSize: fontSize.sm, marginTop: 2 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgePac: { backgroundColor: '#E3F2FD' },
  badgeAdmin: { backgroundColor: colors.primaryLight },
  badgeText: { fontSize: fontSize.xs, fontWeight: '700' },
  badgePacText: { color: '#0D47A1' },
  badgeAdminText: { color: colors.primaryDark },
  error: { color: colors.danger, marginBottom: spacing.md },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
