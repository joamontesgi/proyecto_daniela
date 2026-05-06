import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminHomeScreen from '../screens/admin/HomeScreen';
import UsersListScreen from '../screens/admin/UsersListScreen';
import UserFormScreen from '../screens/admin/UserFormScreen';
import UserDetailScreen from '../screens/admin/UserDetailScreen';
import HistoryScreen from '../screens/admin/HistoryScreen';
import UserMeasurementsScreen from '../screens/admin/UserMeasurementsScreen';
import MeasurementDetailScreen from '../screens/paciente/MeasurementDetailScreen';
import ProfileScreen from '../screens/paciente/ProfileScreen';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();

export default function AdminNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        headerTintColor: colors.primary,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="AdminHome"
        component={AdminHomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="UsersList"
        component={UsersListScreen}
        options={{ title: 'Usuarios' }}
      />
      <Stack.Screen
        name="UserForm"
        component={UserFormScreen}
        options={{ title: 'Usuario' }}
      />
      <Stack.Screen
        name="UserDetail"
        component={UserDetailScreen}
        options={{ title: 'Detalle de usuario' }}
      />
      <Stack.Screen
        name="UserMeasurements"
        component={UserMeasurementsScreen}
        options={{ title: 'Mediciones del paciente' }}
      />
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: 'Histórico' }}
      />
      <Stack.Screen
        name="HistoryDetail"
        component={MeasurementDetailScreen}
        options={{ title: 'Detalle de medición' }}
      />
      <Stack.Screen
        name="AdminProfile"
        component={ProfileScreen}
        options={{ title: 'Mi perfil' }}
      />
    </Stack.Navigator>
  );
}
