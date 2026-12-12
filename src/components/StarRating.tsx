import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  value: number;
  size?: number;
  /** When given, stars are tappable and call this with 1-5. */
  onChange?: (v: number) => void;
}

const STAR = '#f5a623';

export default function StarRating({ value, size = 16, onChange }: Props) {
  return (
    <View style={s.row}>
      {[1, 2, 3, 4, 5].map((n) => {
        const name = value >= n ? 'star' : value >= n - 0.5 ? 'star-half' : 'star-outline';
        const icon = <Ionicons name={name} size={size} color={STAR} />;
        return onChange ? (
          <Pressable key={n} hitSlop={6} onPress={() => onChange(n)} style={{ marginRight: 4 }}>
            {icon}
          </Pressable>
        ) : (
          <View key={n} style={{ marginRight: 2 }}>
            {icon}
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center' } });
