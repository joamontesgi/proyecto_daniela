import React from 'react';
import { Pressable, StyleSheet, Switch as RNSwitch, Text, View } from 'react-native';
import { colors, fontSize, spacing } from '../theme/colors';

export default function Switch({ label, value, onValueChange, helper }) {
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      style={styles.row}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        {helper ? <Text style={styles.helper}>{helper}</Text> : null}
      </View>
      <RNSwitch
        value={!!value}
        onValueChange={onValueChange}
        trackColor={{ false: '#D1D5DB', true: colors.primaryLight }}
        thumbColor={value ? colors.primary : '#F3F4F6'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  label: { fontSize: fontSize.md, color: colors.text, fontWeight: '500' },
  helper: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
});
