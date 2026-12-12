import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import api, { errorMessage } from '../api/client';
import FormField, { FieldLabel } from '../components/FormField';
import { Button, Center, Chip } from '../components/UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { Course, CourseFilters, Institute, RootScreenProps } from '../types';

const LEVELS = [1, 2, 3, 4, 5, 6, 7];

export default function CourseFormScreen({ route, navigation }: RootScreenProps<'CourseForm'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const id = route.params?.id;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [sectors, setSectors] = useState<string[]>([]);

  const [instituteId, setInstituteId] = useState('');
  const [name, setName] = useState('');
  const [sector, setSector] = useState('');
  const [level, setLevel] = useState<number | null>(null);
  const [months, setMonths] = useState('');
  const [fee, setFee] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: id ? 'Edit course' : 'Add course' });
    (async () => {
      try {
        const [inst, filt, course] = await Promise.all([
          api.get<{ items: Institute[] }>('/institutes'),
          api.get<CourseFilters>('/courses/filters'),
          id ? api.get<{ item: Course }>(`/courses/${id}`) : Promise.resolve(null),
        ]);
        setInstitutes(inst.data.items);
        setSectors(filt.data.sectors);
        if (course) {
          const c = course.data.item;
          setInstituteId(c.institute._id);
          setName(c.name);
          setSector(c.sector);
          setLevel(c.nvqLevel);
          setMonths(String(c.durationMonths));
          setFee(String(c.feeLkr));
          setImageUrl(c.imageUrl ?? '');
        }
      } catch (e) {
        Alert.alert('Error', errorMessage(e));
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigation]);

  const save = async () => {
    const durationMonths = Number(months);
    const feeLkr = Number(fee);
    if (!instituteId) return Alert.alert('Missing details', 'Choose an institute.');
    if (!name.trim() || !sector.trim()) return Alert.alert('Missing details', 'Name and sector are required.');
    if (!level) return Alert.alert('Missing details', 'Choose an NVQ level.');
    if (!Number.isFinite(durationMonths) || durationMonths < 1) {
      return Alert.alert('Invalid duration', 'Duration must be at least 1 month.');
    }
    if (fee.trim() === '' || !Number.isFinite(feeLkr) || feeLkr < 0) {
      return Alert.alert('Invalid fee', 'Enter the fee in LKR (0 or more).');
    }
    if (imageUrl.trim() && !/^https?:\/\//i.test(imageUrl.trim())) {
      return Alert.alert('Invalid image URL', 'The image URL must start with http:// or https://');
    }
    const body = {
      institute: instituteId,
      name: name.trim(),
      sector: sector.trim(),
      nvqLevel: level,
      durationMonths,
      feeLkr,
      imageUrl: imageUrl.trim(),
    };
    setSaving(true);
    try {
      if (id) await api.put(`/courses/${id}`, body);
      else await api.post('/courses', body);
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
        <FieldLabel label="Institute" required />
        {institutes.length === 0 ? (
          <FieldLabel label="Add an institute first (Admin tab → Institutes)." />
        ) : (
          <View style={s.wrap}>
            {institutes.map((i) => (
              <View key={i._id} style={{ marginBottom: 8 }}>
                <Chip label={i.name} active={instituteId === i._id} onPress={() => setInstituteId(i._id)} />
              </View>
            ))}
          </View>
        )}

        <FormField label="Course name" required value={name} onChangeText={setName} autoCapitalize="words" />
        <FormField label="Sector" required value={sector} onChangeText={setSector} autoCapitalize="words" />
        {sectors.length > 0 ? (
          <View style={[s.wrap, { marginTop: -6, marginBottom: 14 }]}>
            {sectors.map((x) => (
              <View key={x} style={{ marginBottom: 8 }}>
                <Chip label={x} active={sector === x} onPress={() => setSector(x)} />
              </View>
            ))}
          </View>
        ) : null}

        <FieldLabel label="NVQ level" required />
        <View style={[s.wrap, { marginBottom: 6 }]}>
          {LEVELS.map((l) => (
            <View key={l} style={{ marginBottom: 8 }}>
              <Chip label={`L${l}`} active={level === l} onPress={() => setLevel(l)} />
            </View>
          ))}
        </View>

        <FormField label="Duration (months)" required value={months} onChangeText={setMonths} keyboardType="number-pad" />
        <FormField label="Fee (LKR)" required value={fee} onChangeText={setFee} keyboardType="number-pad" />
        <FormField label="Image URL" value={imageUrl} onChangeText={setImageUrl} keyboardType="url" placeholder="https://…jpg" />
        <Button title={id ? 'Save changes' : 'Create course'} onPress={save} loading={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({ wrap: { flexDirection: 'row', flexWrap: 'wrap' } });
