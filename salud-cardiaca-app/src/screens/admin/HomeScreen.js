import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { colors, fontSize, spacing } from '../../theme/colors';

export default function AdminHomeScreen({ navigation }) {
  const { user, logout } = useAuth();

  return (
    <Screen>
      <Header
        title={`Hola, ${user?.nombres?.split(' ')[0] || 'Admin'}`}
        subtitle="Panel de administración"
      />

      <Card onPress={() => navigation.navigate('UsersList')}>
        <Text style={styles.title}>Usuarios</Text>
        <Text style={styles.desc}>
          Administra pacientes y administradores: crear, editar, eliminar y consultar.
        </Text>
      </Card>

      <Card onPress={() => navigation.navigate('History')}>
        <Text style={styles.title}>Histórico global de mediciones</Text>
        <Text style={styles.desc}>
          Consulta todas las mediciones registradas, con filtros por paciente,
          fecha y clasificación.
        </Text>
      </Card>

      <View style={{ height: spacing.md }} />
      <Button title="Mi perfil" variant="outline" onPress={() => navigation.navigate('AdminProfile')} />
      <View style={{ height: spacing.sm }} />
      <Button title="Cerrar sesión" variant="danger" onPress={logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  desc: { color: colors.textMuted, fontSize: fontSize.sm },
});
