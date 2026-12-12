import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToggleSave } from '../hooks/useToggleSave';
import { Button, Center } from '../components/UI';
import AdminBar from '../components/AdminBar';
import ContactActions from '../components/ContactActions';
import CourseImage from '../components/CourseImage';
import InstituteImage from '../components/InstituteImage';
import { ErrorState } from '../components/StateViews';
import { formatFee, type Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import { shareCourse } from '../utils/contact';
import type { Course, RootScreenProps } from '../types';

function Row({ label, value }: { label: string; value?: string }) {
  const { s } = useThemedStyles(makeStyles);
  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      <Text style={s.value}>{value}</Text>
    </View>
  );
}

export default function CourseDetailScreen({ route, navigation }: RootScreenProps<'CourseDetail'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const { id } = route.params;
  const { user, savedIds } = useAuth();
  const onToggle = useToggleSave();
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    api
      .get<{ item: Course }>(`/courses/${id}`)
      .then((r) => setCourse(r.data.item))
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [id]);

  // Reload on focus so edits made in the form show up when returning.
  useFocusEffect(load);

  const confirmDelete = () =>
    Alert.alert('Delete this course?', 'It will also be removed from users\' saved lists.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/courses/${id}`);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Could not delete', errorMessage(e));
          }
        },
      },
    ]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!course) {
    return (
      <Center>
        <ActivityIndicator color={colors.primary} />
      </Center>
    );
  }

  const inst = course.institute;
  const saved = savedIds.includes(course._id);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <CourseImage
        uri={course.imageUrl}
        sector={course.sector}
        height={200}
        style={{ borderRadius: 12, marginBottom: 14, overflow: 'hidden' }}
      />
      {user?.role === 'Admin' ? (
        <AdminBar onEdit={() => navigation.navigate('CourseForm', { id })} onDelete={confirmDelete} />
      ) : null}
      <View style={s.titleRow}>
        <Text style={s.title}>{course.name}</Text>
        <Pressable hitSlop={12} onPress={() => shareCourse(course).catch(() => {})}>
          <Ionicons name="share-social-outline" size={26} color={colors.primary} />
        </Pressable>
      </View>

      <View style={s.card}>
        <Row label="Sector" value={course.sector} />
        <Row label="NVQ level" value={`Level ${course.nvqLevel}`} />
        <Row label="Duration" value={`${course.durationMonths} months`} />
        <Row label="Fee" value={formatFee(course.feeLkr)} />
      </View>

      <Text style={s.section}>Institute</Text>
      <Pressable style={[s.card, s.instRow]} onPress={() => navigation.navigate('InstituteDetail', { id: inst._id })}>
        <InstituteImage uri={inst.imageUrl} name={inst.name} height={52} width={52} style={{ borderRadius: 10, overflow: 'hidden' }} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.instName}>{inst.name}</Text>
          <Text style={s.label}>
            {inst.ownershipType} · {inst.district}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>

      <ContactActions institute={inst} />

      <Button
        title={!user ? 'Sign in to save' : saved ? 'Remove from saved' : 'Save course'}
        variant={saved ? 'outline' : 'primary'}
        onPress={() => onToggle(course._id)}
      />
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  title: { flex: 1, fontSize: 24, fontWeight: '800', color: colors.text, marginRight: 12 },
  section: { fontSize: 16, fontWeight: '700', color: colors.primaryDark, marginTop: 8, marginBottom: 8 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  instRow: { flexDirection: 'row', alignItems: 'center' },
  instName: { fontWeight: '700', color: colors.text, fontSize: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  label: { color: colors.muted },
  value: { color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 16 },
});
