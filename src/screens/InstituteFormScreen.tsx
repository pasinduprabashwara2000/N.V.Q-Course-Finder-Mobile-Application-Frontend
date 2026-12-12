import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import api, { errorMessage } from '../api/client';
import FormField, { FieldLabel } from '../components/FormField';
import { Button, Center, Chip } from '../components/UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { Institute, RootScreenProps } from '../types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function InstituteFormScreen({ route, navigation }: RootScreenProps<'InstituteForm'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const id = route.params?.id;
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [ownership, setOwnership] = useState<'Govt' | 'Private'>('Govt');
  const [district, setDistrict] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: id ? 'Edit institute' : 'Add institute' });
    if (!id) return;
    api
      .get<{ item: Institute }>(`/institutes/${id}`)
      .then(({ data }) => {
        const i = data.item;
        setName(i.name);
        setOwnership(i.ownershipType);
        setDistrict(i.district);
        setPhone(i.phone ?? '');
        setEmail(i.email ?? '');
        setWebsite(i.website ?? '');
        setAddress(i.address ?? '');
        setImageUrl(i.imageUrl ?? '');
      })
      .catch((e: unknown) => {
        Alert.alert('Error', errorMessage(e));
        navigation.goBack();
      })
      .finally(() => setLoading(false));
  }, [id, navigation]);

  const save = async () => {
    if (!name.trim() || !district.trim()) {
      Alert.alert('Missing details', 'Name and district are required.');
      return;
    }
    if (email.trim() && !EMAIL_RE.test(email.trim())) {
      Alert.alert('Invalid email', 'Enter a valid email address or leave it empty.');
      return;
    }
    if (imageUrl.trim() && !/^https?:\/\//i.test(imageUrl.trim())) {
      Alert.alert('Invalid image URL', 'The image URL must start with http:// or https://');
      return;
    }
    // Send '' for cleared optional fields so editing can remove them.
    const body = {
      name: name.trim(),
      ownershipType: ownership,
      district: district.trim(),
      phone: phone.trim(),
      email: email.trim(),
      website: website.trim(),
      address: address.trim(),
      imageUrl: imageUrl.trim(),
    };
    setSaving(true);
    try {
      if (id) await api.put(`/institutes/${id}`, body);
      else await api.post('/institutes', body);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Could not save', errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Center>
        <ActivityIndicator color={colors.primary} />
      </Center>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <FormField label="Name" required value={name} onChangeText={setName} autoCapitalize="words" />
        <FieldLabel label="Type" required />
        <View style={s.chips}>
          <Chip label="Govt" active={ownership === 'Govt'} onPress={() => setOwnership('Govt')} />
          <Chip label="Private" active={ownership === 'Private'} onPress={() => setOwnership('Private')} />
        </View>
        <FormField label="District" required value={district} onChangeText={setDistrict} autoCapitalize="words" />
        <FormField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="0771234567" />
        <FormField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <FormField label="Website" value={website} onChangeText={setWebsite} keyboardType="url" placeholder="https://" />
        <FormField label="Address" value={address} onChangeText={setAddress} autoCapitalize="sentences" />
        <FormField label="Image URL" value={imageUrl} onChangeText={setImageUrl} keyboardType="url" placeholder="https://…jpg" />
        <Button title={id ? 'Save changes' : 'Create institute'} onPress={save} loading={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({ chips: { flexDirection: 'row', marginBottom: 14 } });
