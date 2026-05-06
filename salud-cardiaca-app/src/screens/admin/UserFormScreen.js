import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import Screen from '../../components/Screen';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Switch from '../../components/Switch';
import Button from '../../components/Button';
import { adminUsersApi } from '../../api/admin';
import { extractErrorMessage } from '../../api/client';
import { colors, spacing } from '../../theme/colors';

const empty = {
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
  rol: 'paciente',
  activo: true,
};

export default function UserFormScreen({ route, navigation }) {
  const id = route.params?.id;
  const editing = !!id;

  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!editing) return;
    (async () => {
      try {
        const data = await adminUsersApi.show(id);
        const u = data?.user || {};
        setForm({
          cedula: u.cedula || '',
          nombres: u.nombres || '',
          apellidos: u.apellidos || '',
          email: u.email || '',
          fecha_nacimiento: (u.fecha_nacimiento || '').slice(0, 10),
          sexo_biologico: u.sexo_biologico || 'Femenino',
          telefono: u.telefono || '',
          pais: u.pais || '',
          departamento: u.departamento || '',
          ciudad: u.ciudad || '',
          direccion: u.direccion || '',
          password: '',
          rol: u.rol || 'paciente',
          activo: !!u.activo,
        });
      } catch (e) {
        Alert.alert('Error', extractErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, editing]);

  const onSubmit = async () => {
    setSaving(true);
    try {
      const payload = { ...form };
      if (editing && !payload.password) {
        delete payload.password;
      }
      if (editing) {
        await adminUsersApi.update(id, payload);
        Alert.alert('Listo', 'Usuario actualizado correctamente.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await adminUsersApi.create(payload);
        Alert.alert('Listo', 'Usuario creado correctamente.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (e) {
      Alert.alert('Error', extractErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title={editing ? 'Editar usuario' : 'Nuevo usuario'} />

      <Input label="Cédula" value={form.cedula} onChangeText={(v) => set('cedula', v)} keyboardType="numeric" />
      <Input label="Nombres" value={form.nombres} onChangeText={(v) => set('nombres', v)} autoCapitalize="words" />
      <Input label="Apellidos" value={form.apellidos} onChangeText={(v) => set('apellidos', v)} autoCapitalize="words" />
      <Input label="Correo" value={form.email} onChangeText={(v) => set('email', v)} keyboardType="email-address" />
      <Input
        label="Fecha de nacimiento"
        value={form.fecha_nacimiento}
        onChangeText={(v) => set('fecha_nacimiento', v)}
        helper="Formato: AAAA-MM-DD"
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

      <Select
        label="Rol"
        value={form.rol}
        onChange={(v) => set('rol', v)}
        options={[
          { value: 'paciente', label: 'Paciente' },
          { value: 'administrador', label: 'Administrador' },
        ]}
      />

      <Switch
        label="Usuario activo"
        value={form.activo}
        onValueChange={(v) => set('activo', v)}
      />

      <Input
        label={editing ? 'Nueva contraseña (opcional)' : 'Contraseña'}
        value={form.password}
        onChangeText={(v) => set('password', v)}
        secureTextEntry
        helper={editing ? 'Déjalo vacío para no cambiarla.' : 'Mínimo 8 caracteres.'}
      />

      <Button
        title={editing ? 'Guardar cambios' : 'Crear usuario'}
        onPress={onSubmit}
        loading={saving}
      />
      <View style={{ height: spacing.sm }} />
      <Button title="Cancelar" variant="ghost" onPress={() => navigation.goBack()} />
    </Screen>
  );
}
