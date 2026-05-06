import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { adminUsersApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { colors, fontSize, spacing } from '../../theme/colors';
import { formatDate } from '../../utils/format';

export default function UserDetailScreen({ route, navigation }) {
  const { id } = route.params || {};
  const { user: me } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await adminUsersApi.show(id);
      setUser(data?.user || null);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  const onDelete = () => {
    Alert.alert(
      'Eliminar usuario',
      `¿Seguro que deseas eliminar a ${user?.nombres} ${user?.apellidos}? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await adminUsersApi.destroy(id);
              Alert.alert('Listo', 'Usuario eliminado.', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (e) {
              Alert.alert('Error', extractErrorMessage(e));
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }
  if (error || !user) {
    return (
      <Screen>
        <Header title="Usuario" />
        <Text style={styles.error}>{error || 'No se pudo cargar el usuario.'}</Text>
      </Screen>
    );
  }

  const isMe = me?.id === user.id;

  return (
    <Screen>
      <Header
        title={`${user.nombres} ${user.apellidos}`}
        subtitle={`${user.rol.toUpperCase()} · ${user.activo ? 'Activo' : 'Inactivo'}`}
      />

      <Card>
        <Text style={styles.section}>Identificación</Text>
        <Row label="Cédula" value={user.cedula} />
        <Row label="Correo" value={user.email} />
        <Row label="Fecha de nacimiento" value={formatDate(user.fecha_nacimiento)} />
        <Row label="Sexo" value={user.sexo_biologico} />
      </Card>

      <Card>
        <Text style={styles.section}>Contacto</Text>
        <Row label="Teléfono" value={user.telefono} />
        <Row label="País" value={user.pais} />
        <Row label="Departamento" value={user.departamento} />
        <Row label="Ciudad" value={user.ciudad} />
        <Row label="Dirección" value={user.direccion} />
      </Card>

      {user.rol === 'paciente' ? (
        <Button
          title="Ver mediciones del paciente"
          variant="outline"
          onPress={() => navigation.navigate('UserMeasurements', { id: user.id })}
        />
      ) : null}
      <View style={{ height: spacing.sm }} />
      <Button
        title="Editar usuario"
        onPress={() => navigation.navigate('UserForm', { id: user.id })}
      />
      <View style={{ height: spacing.sm }} />
      {!isMe ? (
        <Button
          title="Eliminar usuario"
          variant="danger"
          loading={deleting}
          onPress={onDelete}
        />
      ) : (
        <Text style={styles.note}>No puedes eliminar tu propio usuario.</Text>
      )}
    </Screen>
  );
}

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || '—'}</Text>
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
  note: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: fontSize.xs,
    marginTop: spacing.sm,
  },
});
