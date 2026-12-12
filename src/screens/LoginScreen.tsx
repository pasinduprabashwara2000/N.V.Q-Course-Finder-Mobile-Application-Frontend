import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { Button, Input } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { RootScreenProps } from '../types';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen({ navigation }: RootScreenProps<'Login'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const { login, loginWithGoogle, setPendingSave } = useAuth();

  // Login is a modal now: close it and return to where the user was.
  const close = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.params?.id_token || response.authentication?.idToken;
      if (!idToken) {
        Alert.alert('Google sign-in', 'No ID token returned');
        return;
      }
      setGLoading(true);
      loginWithGoogle(idToken)
        .then(close)
        .catch((e: unknown) => Alert.alert('Google sign-in failed', errorMessage(e)))
        .finally(() => setGLoading(false));
    } else if (response?.type === 'error') {
      Alert.alert('Google sign-in failed', response.error?.message || 'Unknown error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  const onLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing details', 'Enter email and password');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      close();
    } catch (e) {
      Alert.alert('Login failed', errorMessage(e));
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
        <Text style={s.title}>NVQ Course Finder</Text>
        <Text style={s.sub}>Sign in to save courses and see them on any device</Text>

        <Input placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <View style={{ height: 12 }} />
        <Input placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <View style={{ height: 20 }} />
        <Button title="Sign in" onPress={onLogin} loading={loading} />

        <Text style={s.or}>or</Text>
        <Button
          title="Continue with Google"
          variant="outline"
          onPress={() => promptAsync()}
          loading={gLoading}
          disabled={!request}
        />

        <Text style={s.link} onPress={() => navigation.replace('Register')}>
          New here? Create an account
        </Text>
        <Text
          style={s.later}
          onPress={() => {
            setPendingSave(null);
            close();
          }}
        >
          Maybe later, keep browsing
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: '800', color: colors.primaryDark, textAlign: 'center' },
  sub: { color: colors.muted, textAlign: 'center', marginBottom: 32, marginTop: 4 },
  or: { textAlign: 'center', color: colors.muted, marginVertical: 14 },
  link: { color: colors.primary, textAlign: 'center', marginTop: 24, fontWeight: '600' },
  later: { color: colors.muted, textAlign: 'center', marginTop: 16 },
});
