import React, { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToggleSave } from '../hooks/useToggleSave';
import AdminBar from '../components/AdminBar';
import ContactActions from '../components/ContactActions';
import CourseCard from '../components/CourseCard';
import InstituteImage from '../components/InstituteImage';
import StarRating from '../components/StarRating';
import { ErrorState } from '../components/StateViews';
import { Button, Center } from '../components/UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { Course, Institute, Review, RootScreenProps } from '../types';

interface ReviewsResponse {
  items: Review[];
  summary: { ratingAvg: number; ratingCount: number };
}

function Row({ label, value }: { label: string; value?: string }) {
  const { s } = useThemedStyles(makeStyles);
  if (!value) return null;
  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      <Text style={s.value}>{value}</Text>
    </View>
  );
}

export default function InstituteDetailScreen({ route, navigation }: RootScreenProps<'InstituteDetail'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const { id } = route.params;
  const { user, savedIds } = useAuth();
  const onToggle = useToggleSave();

  const [inst, setInst] = useState<Institute | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [i, r] = await Promise.all([
        api.get<{ item: Institute; courses: Course[] }>(`/institutes/${id}`),
        api.get<ReviewsResponse>(`/institutes/${id}/reviews`),
      ]);
      setInst(i.data.item);
      setCourses(i.data.courses.map((c) => ({ ...c, institute: i.data.item })));
      setReviews(r.data.items);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const mine = user ? reviews.find((r) => r.user?._id === user.id) : undefined;

  // Pre-fill the form with the user's existing review.
  useEffect(() => {
    setRating(mine?.rating ?? 0);
    setComment(mine?.comment ?? '');
  }, [mine?._id, mine?.rating, mine?.comment]);

  const submit = async () => {
    if (!rating) {
      Alert.alert('Rating needed', 'Tap the stars to choose a rating from 1 to 5.');
      return;
    }
    setSaving(true);
    try {
      await api.post(`/institutes/${id}/reviews`, { rating, comment: comment.trim() });
      await load();
    } catch (e) {
      Alert.alert('Could not save review', errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const removeMine = () =>
    Alert.alert('Delete your review?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/institutes/${id}/reviews/me`);
            setRating(0);
            setComment('');
            await load();
          } catch (e) {
            Alert.alert('Error', errorMessage(e));
          }
        },
      },
    ]);

  const confirmDelete = () =>
    Alert.alert('Delete this institute?', 'All of its courses and reviews will be deleted too.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/institutes/${id}`);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Could not delete', errorMessage(e));
          }
        },
      },
    ]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!inst) {
    return (
      <Center>
        <ActivityIndicator color={colors.primary} />
      </Center>
    );
  }

  const count = inst.ratingCount ?? 0;

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <InstituteImage
        uri={inst.imageUrl}
        name={inst.name}
        height={180}
        style={{ borderRadius: 12, marginBottom: 14, overflow: 'hidden' }}
      />
      {user?.role === 'Admin' ? (
        <AdminBar onEdit={() => navigation.navigate('InstituteForm', { id })} onDelete={confirmDelete} />
      ) : null}
      <Text style={s.title}>{inst.name}</Text>
      <View style={s.ratingRow}>
        <StarRating value={inst.ratingAvg ?? 0} size={18} />
        <Text style={s.ratingText}>
          {count ? `  ${inst.ratingAvg?.toFixed(1)} · ${count} review${count === 1 ? '' : 's'}` : '  No reviews yet'}
        </Text>
      </View>

      <ContactActions institute={inst} />

      <View style={s.card}>
        <Row label="Type" value={inst.ownershipType} />
        <Row label="District" value={inst.district} />
        <Row label="Address" value={inst.address} />
        <Row label="Phone" value={inst.phone} />
        <Row label="Email" value={inst.email} />
        <Row label="Website" value={inst.website} />
      </View>

      <Text style={s.section}>Courses ({courses.length})</Text>
      {courses.length === 0 ? <Text style={s.muted}>No courses listed yet.</Text> : null}
      {courses.map((c) => (
        <CourseCard
          key={c._id}
          course={c}
          saved={savedIds.includes(c._id)}
          onPress={() => navigation.navigate('CourseDetail', { id: c._id })}
          onToggleSave={() => onToggle(c._id)}
        />
      ))}

      <Text style={s.section}>Reviews</Text>
      <View style={s.card}>
        {user ? (
          <>
            <Text style={s.formTitle}>{mine ? 'Your review' : 'Rate this institute'}</Text>
            <StarRating value={rating} size={30} onChange={setRating} />
            <TextInput
              style={s.comment}
              placeholder="Share your experience (optional)"
              placeholderTextColor={colors.muted}
              value={comment}
              onChangeText={setComment}
              multiline
              maxLength={500}
            />
            <Button title={mine ? 'Update review' : 'Submit review'} onPress={submit} loading={saving} />
            {mine ? (
              <Button title="Delete my review" variant="outline" onPress={removeMine} style={{ marginTop: 10 }} />
            ) : null}
          </>
        ) : (
          <>
            <Text style={s.muted}>Sign in to rate and review this institute.</Text>
            <Button title="Sign in" onPress={() => navigation.navigate('Login')} style={{ marginTop: 12 }} />
          </>
        )}
      </View>

      {reviews.map((r) => (
        <View key={r._id} style={s.review}>
          <View style={s.reviewHead}>
            <Text style={s.reviewer}>{r.user?.name ?? 'Former user'}</Text>
            <StarRating value={r.rating} size={14} />
          </View>
          {r.comment ? <Text style={s.reviewText}>{r.comment}</Text> : null}
          <Text style={s.date}>{new Date(r.createdAt).toLocaleDateString()}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 14 },
  ratingText: { color: colors.muted },
  section: { fontSize: 16, fontWeight: '700', color: colors.primaryDark, marginTop: 8, marginBottom: 8 },
  muted: { color: colors.muted },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  label: { color: colors.muted },
  value: { color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 16 },
  formTitle: { fontWeight: '700', color: colors.text, marginBottom: 8 },
  comment: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    marginVertical: 12,
    color: colors.text,
    textAlignVertical: 'top',
  },
  review: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewer: { fontWeight: '700', color: colors.text },
  reviewText: { color: colors.text, marginTop: 6 },
  date: { color: colors.muted, fontSize: 11, marginTop: 6 },
});
