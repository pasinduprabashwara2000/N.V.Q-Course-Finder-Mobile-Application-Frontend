import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Input } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { RootScreenProps } from '../types';

export default function EditProfileScreen({ navigation }: RootScreenProps<'EditProfile'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const saveName = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Enter your name.');
      return;
    }
    setSavingName(true);
    try {
      await updateProfile({ name: name.trim() });
      Alert.alert('Saved', 'Your name was updated.');
    } catch (e) {
      Alert.alert('Could not save', errorMessage(e));
    } finally {
      setSavingName(false);
    }
  };

  const savePassword = async () => {
    if (next.length < 8) {
      Alert.alert('Weak password', 'Use at least 8 characters.');
      return;
    }
    if (next !== confirm) {
      Alert.alert('Passwords differ', 'The new password and confirmation do not match.');
      return;
    }
    setSavingPw(true);
    try {
      await updateProfile({ password: next, currentPassword: current });
      setCurrent('');
      setNext('');
      setConfirm('');
      Alert.alert('Password changed', 'Use your new password next time you sign in.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Could not change password', errorMessage(e));
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <Text style={s.section}>Profile</Text>
        <Input placeholder="Name" value={name} onChangeText={setName} autoCapitalize="words" />
        <Text style={s.hint}>{user?.email}</Text>
        <Button title="Save name" onPress={saveName} loading={savingName} />

        <Text style={[s.section, { marginTop: 32 }]}>Change password</Text>
        <Input placeholder="Current password" value={current} onChangeText={setCurrent} secureTextEntry />
        <View style={{ height: 12 }} />
        <Input placeholder="New password (8+ characters)" value={next} onChangeText={setNext} secureTextEntry />
        <View style={{ height: 12 }} />
        <Input placeholder="Confirm new password" value={confirm} onChangeText={setConfirm} secureTextEntry />
        <Text style={s.hint}>Signed up with Google only? Leave "Current password" empty to set one.</Text>
        <Button title="Change password" variant="outline" onPress={savePassword} loading={savingPw} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: { padding: 20 },
  section: { fontSize: 16, fontWeight: '700', color: colors.primaryDark, marginBottom: 12 },
  hint: { color: colors.muted, fontSize: 12, marginVertical: 12 },
});
