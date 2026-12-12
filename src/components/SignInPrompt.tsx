import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from './UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { RootStackParamList } from '../types';

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
}

/** Shown to guests on screens that need an account (Saved, Account). */
export default function SignInPrompt({ icon, title, message }: Props) {
  const { colors, s } = useThemedStyles(makeStyles);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View style={s.container}>
      <Ionicons name={icon} size={56} color={colors.primary} />
      <Text style={s.title}>{title}</Text>
      <Text style={s.msg}>{message}</Text>
      <Button title="Sign in" onPress={() => navigation.navigate('Login')} style={s.btn} />
      <Button
        title="Create a free account"
        variant="outline"
        onPress={() => navigation.navigate('Register')}
        style={[s.btn, { marginTop: 10 }]}
      />
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 16 },
  msg: { color: colors.muted, textAlign: 'center', marginTop: 8, marginBottom: 24 },
  btn: { alignSelf: 'stretch' },
});
