import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Chip } from '../components/UI';
import { useTheme, type ThemeMode } from '../context/ThemeContext';
import SignInPrompt from '../components/SignInPrompt';
import { useAuth } from '../context/AuthContext';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { RootStackParamList } from '../types';

export default function ProfileScreen() {
  const { colors, s } = useThemedStyles(makeStyles);
  const { user, logout, savedIds } = useAuth();
  const { mode, setMode } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (!user) {
    return (
      <SignInPrompt
        icon="person-circle-outline"
        title="You're browsing as a guest"
        message="An account is only needed to save courses and write reviews. Sign in to keep your saved list on any device."
      />
    );
  }

  return (
    <View style={s.container}>
      <View style={s.avatar}>
        <Text style={s.avatarText}>{user.name?.[0]?.toUpperCase() || '?'}</Text>
      </View>
      <Text style={s.name}>{user.name}</Text>
      <Text style={s.email}>{user.email}</Text>
      <Text style={s.meta}>
        {user.role} · {savedIds.length} saved course{savedIds.length === 1 ? '' : 's'}
      </Text>
      <Text style={s.appearance}>Appearance</Text>
      <View style={{ flexDirection: 'row' }}>
        {(['system', 'light', 'dark'] as ThemeMode[]).map((m) => (
          <Chip key={m} label={m[0].toUpperCase() + m.slice(1)} active={mode === m} onPress={() => setMode(m)} />
        ))}
      </View>
      <Button
        title="Edit profile & password"
        onPress={() => navigation.navigate('EditProfile')}
        style={{ marginTop: 24, alignSelf: 'stretch' }}
      />
      <Button title="Log out" variant="outline" onPress={logout} style={{ marginTop: 12, alignSelf: 'stretch' }} />
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 24, paddingTop: 48, backgroundColor: colors.bg },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700', marginTop: 16, color: colors.text },
  email: { color: colors.muted, marginTop: 4 },
  appearance: { color: colors.muted, fontSize: 12, fontWeight: '600', marginTop: 28, marginBottom: 8 },
  meta: { color: colors.primaryDark, marginTop: 10, fontWeight: '600' },
});
