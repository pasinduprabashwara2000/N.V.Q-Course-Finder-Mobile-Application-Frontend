import React, { useState } from 'react';
import { DimensionValue, Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const SECTORS: Record<string, { icon: IconName; bg: string }> = {
  construction: { icon: 'construct', bg: '#d97706' },
  manufacturing: { icon: 'cog', bg: '#475569' },
  automotive: { icon: 'car-sport', bg: '#dc2626' },
  ict: { icon: 'laptop', bg: '#2563eb' },
  hospitality: { icon: 'restaurant', bg: '#7c3aed' },
};
const DEFAULT = { icon: 'school' as IconName, bg: '#0b6e4f' };

interface Props {
  uri?: string;
  sector: string;
  height: number;
  width?: DimensionValue;
  style?: StyleProp<ViewStyle>;
}

/** Shows the course photo; falls back to a coloured sector banner when there is no URL or it fails to load. */
export default function CourseImage({ uri, sector, height, width = '100%', style }: Props) {
  const [failed, setFailed] = useState(false);
  const look = SECTORS[sector?.toLowerCase()] ?? DEFAULT;

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={[{ height, width, backgroundColor: look.bg }, style as object]}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <View style={[s.fallback, { height, width, backgroundColor: look.bg }, style]}>
      <Ionicons name={look.icon} size={Math.min(height * 0.5, 64)} color="rgba(255,255,255,0.9)" />
    </View>
  );
}

const s = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
});
