import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from './UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';

/** Edit / Delete buttons shown to admins on detail pages. */
export default function AdminBar({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  const { colors, s } = useThemedStyles(makeStyles);
  return (
    <View style={s.row}>
      <Button title="Edit" variant="outline" onPress={onEdit} style={{ flex: 1, marginRight: 8 }} />
      <Button title="Delete" variant="outline" onPress={onDelete} style={{ flex: 1, borderColor: colors.danger }} />
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({ row: { flexDirection: 'row', marginBottom: 14 } });
