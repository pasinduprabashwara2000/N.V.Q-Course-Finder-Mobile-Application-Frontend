import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { Institute } from '../types';
import InstituteImage from './InstituteImage';
import StarRating from './StarRating';

export default function InstituteCard({ institute, onPress }: { institute: Institute; onPress: () => void }) {
  const { colors, s } = useThemedStyles(makeStyles);
  const rated = (institute.ratingCount ?? 0) > 0;
  return (
    <Pressable onPress={onPress} style={s.card}>
      <InstituteImage uri={institute.imageUrl} name={institute.name} height={110} />
      <View style={s.body}>
        <Text style={s.title}>{institute.name}</Text>
        <View style={s.row}>
          <Text style={s.badge}>{institute.ownershipType}</Text>
          <Text style={s.meta}>{institute.district}</Text>
        </View>
        <View style={[s.row, { marginTop: 8 }]}>
          {rated ? (
            <>
              <StarRating value={institute.ratingAvg ?? 0} size={14} />
              <Text style={s.meta}>
                {'  '}
                {institute.ratingAvg?.toFixed(1)} ({institute.ratingCount})
              </Text>
            </>
          ) : (
            <Text style={s.meta}>No reviews yet</Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  body: { padding: 14 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  badge: {
    backgroundColor: colors.chip,
    color: colors.primaryDark,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 8,
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  meta: { color: colors.muted, fontSize: 12 },
});
