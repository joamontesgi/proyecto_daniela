import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/paciente/HomeScreen';
import MeasurementsListScreen from '../screens/paciente/MeasurementsListScreen';
import NewMeasurementScreen from '../screens/paciente/NewMeasurementScreen';
import MeasurementDetailScreen from '../screens/paciente/MeasurementDetailScreen';
import ProfileScreen from '../screens/paciente/ProfileScreen';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();

export default function PacienteNavigator() {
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
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MeasurementsList"
        component={MeasurementsListScreen}
        options={{ title: 'Mis mediciones' }}
      />
      <Stack.Screen
        name="NewMeasurement"
        component={NewMeasurementScreen}
        options={{ title: 'Nueva medición' }}
      />
      <Stack.Screen
        name="MeasurementDetail"
        component={MeasurementDetailScreen}
        options={{ title: 'Detalle' }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
    </Stack.Navigator>
  );
}
