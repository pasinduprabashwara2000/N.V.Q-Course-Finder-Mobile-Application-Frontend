import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Input } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { RootScreenProps } from '../types';

export default function RegisterScreen({ navigation }: RootScreenProps<'Register'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!name || !email || !password) {
      Alert.alert('Missing details', 'Fill in all fields');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Weak password', 'Use at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      if (navigation.canGoBack()) navigation.goBack();
    } catch (e) {
      Alert.alert('Registration failed', errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>Create account</Text>
        <Input placeholder="Full name" value={name} onChangeText={setName} autoCapitalize="words" />
        <View style={{ height: 12 }} />
        <Input placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <View style={{ height: 12 }} />
        <Input placeholder="Password (min 8 chars)" value={password} onChangeText={setPassword} secureTextEntry />
        <View style={{ height: 20 }} />
        <Button title="Sign up" onPress={onSubmit} loading={loading} />
        <Text style={s.link} onPress={() => navigation.replace('Login')}>
          Already have an account? Sign in
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 26, fontWeight: '800', color: colors.primaryDark, textAlign: 'center', marginBottom: 24 },
  link: { color: colors.primary, textAlign: 'center', marginTop: 24, fontWeight: '600' },
});
