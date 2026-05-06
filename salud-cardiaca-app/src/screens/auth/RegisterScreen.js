import React, { useState } from 'react';
import { Alert } from 'react-native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';

const initial = {
  cedula: '',
  nombres: '',
  apellidos: '',
  email: '',
  fecha_nacimiento: '',
  sexo_biologico: 'Femenino',
  telefono: '',
  pais: 'Colombia',
  departamento: '',
  ciudad: '',
  direccion: '',
  password: '',
  password_confirmation: '',
};

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async () => {
    setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (!res.ok) {
      Alert.alert('Error', res.message);
    }
  };

  return (
    <Screen>
      <Header
        title="Crear cuenta"
        subtitle="Registro de pacientes. Completa tus datos."
      />

      <Input label="Cédula" value={form.cedula} onChangeText={(v) => set('cedula', v)} keyboardType="numeric" />
      <Input label="Nombres" value={form.nombres} onChangeText={(v) => set('nombres', v)} autoCapitalize="words" />
      <Input label="Apellidos" value={form.apellidos} onChangeText={(v) => set('apellidos', v)} autoCapitalize="words" />
      <Input label="Correo" value={form.email} onChangeText={(v) => set('email', v)} keyboardType="email-address" />
      <Input
        label="Fecha de nacimiento"
        value={form.fecha_nacimiento}
        onChangeText={(v) => set('fecha_nacimiento', v)}
        placeholder="YYYY-MM-DD"
        helper="Formato: AAAA-MM-DD (ej. 1995-05-20)"
      />

      <Select
        label="Sexo biológico"
        value={form.sexo_biologico}
        onChange={(v) => set('sexo_biologico', v)}
        options={['Femenino', 'Masculino']}
      />

      <Input label="Teléfono" value={form.telefono} onChangeText={(v) => set('telefono', v)} keyboardType="phone-pad" />
      <Input label="País" value={form.pais} onChangeText={(v) => set('pais', v)} autoCapitalize="words" />
      <Input label="Departamento" value={form.departamento} onChangeText={(v) => set('departamento', v)} autoCapitalize="words" />
      <Input label="Ciudad" value={form.ciudad} onChangeText={(v) => set('ciudad', v)} autoCapitalize="words" />
      <Input label="Dirección" value={form.direccion} onChangeText={(v) => set('direccion', v)} autoCapitalize="sentences" />

      <Input
        label="Contraseña"
        value={form.password}
        onChangeText={(v) => set('password', v)}
        secureTextEntry
        helper="Mínimo 8 caracteres"
      />
      <Input
        label="Confirmar contraseña"
        value={form.password_confirmation}
        onChangeText={(v) => set('password_confirmation', v)}
        secureTextEntry
      />

      <Button title="Crear cuenta" onPress={onSubmit} loading={loading} />
      <Button
        title="Ya tengo cuenta"
        variant="ghost"
        onPress={() => navigation.goBack()}
      />
    </Screen>
  );
}
