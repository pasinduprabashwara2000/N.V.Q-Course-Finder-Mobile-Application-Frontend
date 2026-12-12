import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { Institute } from '../types';
import {
  callInstitute,
  directionsToInstitute,
  emailInstitute,
  websiteInstitute,
  whatsappInstitute,
} from '../utils/contact';

type Action = { key: string; label: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void };

/** Row of quick-contact buttons. Only shows what the institute actually has. */
export default function ContactActions({ institute }: { institute: Institute }) {
  const { colors, s } = useThemedStyles(makeStyles);
  const actions: Action[] = [];
  if (institute.phone) {
    actions.push({ key: 'call', label: 'Call', icon: 'call', onPress: () => callInstitute(institute) });
    actions.push({ key: 'wa', label: 'WhatsApp', icon: 'logo-whatsapp', onPress: () => whatsappInstitute(institute) });
  }
  if (institute.email) actions.push({ key: 'mail', label: 'Email', icon: 'mail', onPress: () => emailInstitute(institute) });
  if (institute.website) actions.push({ key: 'web', label: 'Website', icon: 'globe-outline', onPress: () => websiteInstitute(institute) });
  actions.push({ key: 'map', label: 'Directions', icon: 'navigate', onPress: () => directionsToInstitute(institute) });

  return (
    <View style={s.row}>
      {actions.map((a) => (
        <Pressable key={a.key} onPress={a.onPress} style={({ pressed }) => [s.item, pressed && { opacity: 0.6 }]}>
          <View style={s.circle}>
            <Ionicons name={a.icon} size={22} color={colors.primary} />
          </View>
          <Text style={s.label}>{a.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  item: { alignItems: 'center', width: 70, marginBottom: 8 },
  circle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 12, color: colors.text, marginTop: 4 },
});
