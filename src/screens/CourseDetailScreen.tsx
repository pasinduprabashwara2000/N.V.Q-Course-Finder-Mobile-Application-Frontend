import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToggleSave } from '../hooks/useToggleSave';
import { Button, Center } from '../components/UI';
import { colors, formatFee } from '../theme';
import type { Course, RootScreenProps } from '../types';

const Row = ({ label, value }: { label: string; value?: string }) => (
  <View style={s.row}>
    <Text style={s.label}>{label}</Text>
    <Text style={s.value}>{value}</Text>
  </View>
);

export default function CourseDetailScreen({ route }: RootScreenProps<'CourseDetail'>) {
  const { id } = route.params;
  const { user, savedIds } = useAuth();
  const onToggle = useToggleSave();
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    api
      .get<{ item: Course }>(`/courses/${id}`)
      .then((r) => setCourse(r.data.item))
      .catch((e: unknown) => Alert.alert('Error', errorMessage(e)));
  }, [id]);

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
      <Text style={s.title}>{course.name}</Text>
      <View style={s.card}>
        <Row label="Sector" value={course.sector} />
        <Row label="NVQ level" value={`Level ${course.nvqLevel}`} />
        <Row label="Duration" value={`${course.durationMonths} months`} />
        <Row label="Fee" value={formatFee(course.feeLkr)} />
      </View>

      <Text style={s.section}>Institute</Text>
      <View style={s.card}>
        <Row label="Name" value={inst.name} />
        <Row label="Type" value={inst.ownershipType} />
        <Row label="District" value={inst.district} />
        {inst.phone ? <Row label="Phone" value={inst.phone} /> : null}
        {inst.website ? <Row label="Website" value={inst.website} /> : null}
      </View>

      <Button
        title={!user ? 'Sign in to save' : saved ? 'Remove from saved' : 'Save course'}
        variant={saved ? 'outline' : 'primary'}
        onPress={() => onToggle(course._id)}
      />
      {inst.phone ? (
        <Button
          title="Call institute"
          variant="outline"
          style={{ marginTop: 10 }}
          onPress={() => Linking.openURL(`tel:${inst.phone}`)}
        />
      ) : null}
      {inst.website ? (
        <Button
          title="Open website"
          variant="outline"
          style={{ marginTop: 10 }}
          onPress={() => Linking.openURL(inst.website as string)}
        />
      ) : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 12 },
  section: { fontSize: 16, fontWeight: '700', color: colors.primaryDark, marginTop: 8, marginBottom: 8 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  label: { color: colors.muted },
  value: { color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 16 },
});
