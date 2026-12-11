import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, formatFee } from '../theme';
import type { Course } from '../types';

interface Props {
  course: Course;
  saved: boolean;
  onPress: () => void;
  onToggleSave: () => void;
}

export default function CourseCard({ course, saved, onPress, onToggleSave }: Props) {
  return (
    <Pressable onPress={onPress} style={s.card}>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>{course.name}</Text>
        <Text style={s.sub}>{course.institute?.name}</Text>
        <View style={s.row}>
          <Text style={s.badge}>NVQ {course.nvqLevel}</Text>
          <Text style={s.badge}>{course.sector}</Text>
          <Text style={s.meta}>{course.durationMonths} mo</Text>
        </View>
        <Text style={s.fee}>{formatFee(course.feeLkr)}</Text>
      </View>
      <Pressable hitSlop={12} onPress={onToggleSave}>
        <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={24} color={colors.primary} />
      </Pressable>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  sub: { color: colors.muted, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 8, flexWrap: 'wrap' },
  badge: {
    backgroundColor: colors.chip,
    color: colors.primaryDark,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 6,
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  meta: { color: colors.muted, fontSize: 12 },
  fee: { marginTop: 8, fontWeight: '700', color: colors.primary },
});
