import React, { useState } from 'react';
import { DimensionValue, Image, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

const PALETTE = ['#0b6e4f', '#2563eb', '#7c3aed', '#d97706', '#dc2626', '#0891b2'];

const initials = (name: string) =>
  name
    .replace(/[^A-Za-z ]/g, ' ')
    .split(' ')
    .filter((w) => w.length > 2 || /^[A-Z]{2,}$/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || name[0]?.toUpperCase() || '?';

const colorFor = (name: string) => PALETTE[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % PALETTE.length];

interface Props {
  uri?: string;
  name: string;
  height: number;
  width?: DimensionValue;
  style?: StyleProp<ViewStyle>;
}

/** Institute photo, or a coloured initials block when there is no photo (or it fails to load). */
export default function InstituteImage({ uri, name, height, width = '100%', style }: Props) {
  const [failed, setFailed] = useState(false);
  const bg = colorFor(name);

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={[{ height, width, backgroundColor: bg }, style as object]}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <View style={[s.fallback, { height, width, backgroundColor: bg }, style]}>
      <Text style={[s.text, { fontSize: Math.min(height * 0.4, 48) }]}>{initials(name)}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
  text: { color: '#fff', fontWeight: '800', letterSpacing: 1 },
});
