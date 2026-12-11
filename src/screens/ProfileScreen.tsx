import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/UI';
import SignInPrompt from '../components/SignInPrompt';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, logout, savedIds } = useAuth();

  if (!user) {
    return (
      <SignInPrompt
        icon="person-circle-outline"
        title="You're browsing as a guest"
        message="An account is only needed to save courses. Sign in to keep your saved list on any device."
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
      <Button title="Log out" variant="outline" onPress={logout} style={{ marginTop: 32, alignSelf: 'stretch' }} />
    </View>
  );
}

const s = StyleSheet.create({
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
  meta: { color: colors.primaryDark, marginTop: 10, fontWeight: '600' },
});
