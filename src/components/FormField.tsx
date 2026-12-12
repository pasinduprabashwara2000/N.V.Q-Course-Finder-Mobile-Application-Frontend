import React from 'react';
import { StyleSheet, Text, TextInputProps, View } from 'react-native';
import { Input } from './UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';

interface Props extends TextInputProps {
  label: string;
  required?: boolean;
}

export default function FormField({ label, required, ...input }: Props) {
  const { colors, s } = useThemedStyles(makeStyles);
  return (
    <View style={s.wrap}>
      <Text style={s.label}>
        {label}
        {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
      </Text>
      <Input {...input} />
    </View>
  );
}

export function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  const { colors, s } = useThemedStyles(makeStyles);
  return (
    <Text style={[s.label, { marginBottom: 8 }]}>
      {label}
      {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
    </Text>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { color: colors.text, fontWeight: '600', marginBottom: 6, fontSize: 13 },
});
