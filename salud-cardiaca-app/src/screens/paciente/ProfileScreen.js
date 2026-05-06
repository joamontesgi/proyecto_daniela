import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { colors, fontSize, spacing } from '../../theme/colors';
import { formatDate } from '../../utils/format';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <Screen>
      <Header title="Mi perfil" subtitle={user.email} />

      <Card>
        <Text style={styles.section}>Identificación</Text>
        <Row label="Cédula" value={user.cedula} />
        <Row label="Nombres" value={user.nombres} />
        <Row label="Apellidos" value={user.apellidos} />
        <Row label="Fecha de nacimiento" value={formatDate(user.fecha_nacimiento)} />
        <Row label="Sexo biológico" value={user.sexo_biologico} />
      </Card>

      <Card>
        <Text style={styles.section}>Contacto</Text>
        <Row label="Teléfono" value={user.telefono} />
        <Row label="País" value={user.pais} />
        <Row label="Departamento" value={user.departamento} />
        <Row label="Ciudad" value={user.ciudad} />
        <Row label="Dirección" value={user.direccion} />
      </Card>

      <Card>
        <Text style={styles.section}>Cuenta</Text>
        <Row label="Rol" value={user.rol} />
        <Row label="Estado" value={user.activo ? 'Activo' : 'Inactivo'} />
      </Card>

      <Button title="Cerrar sesión" variant="danger" onPress={logout} />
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
});
