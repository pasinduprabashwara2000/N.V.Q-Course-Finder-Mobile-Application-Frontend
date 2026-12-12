import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';

export interface Option<T> {
  label: string;
  value: T;
}

interface Props<T extends string | number> {
  label: string;
  options: Option<T>[];
  value: T | null;
  onChange: (v: T | null) => void;
  /** Text for the "no filter" row, e.g. "All sectors". */
  allLabel: string;
}

/** Dropdown field that opens a bottom-sheet list. Selecting the first row clears the filter. */
export default function Dropdown<T extends string | number>({ label, options, value, onChange, allLabel }: Props<T>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  const selected = options.find((o) => o.value === value);
  const rows: Option<T | null>[] = [{ label: allLabel, value: null }, ...options];
  const active = value !== null;

  const pick = (v: T | null) => {
    onChange(v);
    setOpen(false);
  };

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={[s.field, active && s.fieldActive]}>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>{label}</Text>
          <Text style={[s.fieldValue, active && s.fieldValueActive]} numberOfLines={1}>
            {selected ? selected.label : allLabel}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={18} color={active ? colors.primary : colors.muted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={[s.sheet, { paddingBottom: insets.bottom + 8 }]} onPress={() => {}}>
            <View style={s.handle} />
            <Text style={s.sheetTitle}>{label}</Text>
            <FlatList
              data={rows}
              keyExtractor={(r) => String(r.value)}
              renderItem={({ item }) => {
                const isSel = item.value === value;
                return (
                  <Pressable onPress={() => pick(item.value)} style={({ pressed }) => [s.row, pressed && { opacity: 0.6 }]}>
                    <Text style={[s.rowText, isSel && s.rowTextActive]}>{item.label}</Text>
                    {isSel ? <Ionicons name="checkmark" size={20} color={colors.primary} /> : null}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.input,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    fieldActive: { borderColor: colors.primary, backgroundColor: colors.chip },
    fieldLabel: { fontSize: 11, color: colors.muted, fontWeight: '600' },
    fieldValue: { fontSize: 14, color: colors.text, marginTop: 1 },
    fieldValueActive: { color: colors.primaryDark, fontWeight: '700' },
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      maxHeight: '65%',
      paddingTop: 8,
    },
    handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 10 },
    sheetTitle: { fontSize: 16, fontWeight: '700', color: colors.text, paddingHorizontal: 20, marginBottom: 6 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    rowText: { fontSize: 15, color: colors.text },
    rowTextActive: { color: colors.primary, fontWeight: '700' },
  });