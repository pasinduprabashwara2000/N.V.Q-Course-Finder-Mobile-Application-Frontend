import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors, s } = useThemedStyles(makeStyles);
  return (
    <View style={s.box}>
      <Ionicons name="cloud-offline-outline" size={48} color={colors.muted} />
      <Text style={s.title}>Couldn't load data</Text>
      <Text style={s.msg}>{message}</Text>
      <Button title="Try again" onPress={onRetry} style={{ alignSelf: 'stretch', marginTop: 16 }} />
    </View>
  );
}

export function EmptyState({ icon = 'search-outline', message }: { icon?: keyof typeof Ionicons.glyphMap; message: string }) {
  const { colors, s } = useThemedStyles(makeStyles);
  return (
    <View style={s.box}>
      <Ionicons name={icon} size={48} color={colors.muted} />
      <Text style={s.msg}>{message}</Text>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  box: { alignItems: 'center', padding: 32, marginTop: 24 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 12 },
  msg: { color: colors.muted, textAlign: 'center', marginTop: 8 },
});
