import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { errorMessage } from '../api/client';
import { EmptyState, ErrorState } from '../components/StateViews';
import { Button, Chip, Input } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { formatFee, type Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { Course, Institute, Paginated, TabScreenProps } from '../types';

type Mode = 'institutes' | 'courses';

export default function AdminScreen({ navigation }: TabScreenProps<'Admin'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const { user } = useAuth();
  const [mode, setMode] = useState<Mode>('institutes');
  const [q, setQ] = useState('');
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);

  const load = useCallback(
    async (nextPage = 1) => {
      const id = ++reqId.current;
      setLoading(true);
      setError(null);
      try {
        if (mode === 'institutes') {
          const { data } = await api.get<{ items: Institute[] }>('/institutes', { params: { q: q || undefined } });
          if (id === reqId.current) setInstitutes(data.items);
        } else {
          const { data } = await api.get<Paginated<Course>>('/courses', {
            params: { q: q || undefined, page: nextPage, limit: 20 },
          });
          if (id !== reqId.current) return;
          setCourses((prev) => (nextPage === 1 ? data.items : [...prev, ...data.items]));
          setPage(data.page);
          setPages(data.pages);
        }
      } catch (e) {
        if (id === reqId.current) setError(errorMessage(e));
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    },
    [mode, q]
  );

  // Debounced reload on mode/search change.
  useEffect(() => {
    const t = setTimeout(() => load(1), 300);
    return () => clearTimeout(t);
  }, [load]);

  // Refresh when coming back from a form.
  useFocusEffect(
    useCallback(() => {
      load(1);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode])
  );

  if (user?.role !== 'Admin') {
    return <EmptyState icon="lock-closed-outline" message="Admin access only." />;
  }

  const confirmDelete = (kind: Mode, id: string, name: string) =>
    Alert.alert(
      `Delete ${name}?`,
      kind === 'institutes'
        ? 'This also deletes all of its courses and reviews.'
        : 'This also removes it from users\' saved lists.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/${kind}/${id}`);
              if (kind === 'institutes') setInstitutes((l) => l.filter((i) => i._id !== id));
              else setCourses((l) => l.filter((c) => c._id !== id));
            } catch (e) {
              Alert.alert('Could not delete', errorMessage(e));
            }
          },
        },
      ]
    );

  const renderRow = (title: string, sub: string, onEdit: () => void, onDelete: () => void) => (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>{sub}</Text>
      </View>
      <Pressable onPress={onEdit} hitSlop={8}>
        <Text style={s.edit}>Edit</Text>
      </Pressable>
      <Pressable onPress={onDelete} hitSlop={8}>
        <Text style={s.del}>Delete</Text>
      </Pressable>
    </View>
  );

  const header = (
    <View style={s.header}>
      <View style={{ flexDirection: 'row', marginBottom: 12 }}>
        <Chip label="Institutes" active={mode === 'institutes'} onPress={() => setMode('institutes')} />
        <Chip label="Courses" active={mode === 'courses'} onPress={() => setMode('courses')} />
      </View>
      <Input placeholder={`Search ${mode}…`} value={q} onChangeText={setQ} />
      <Button
        title={mode === 'institutes' ? '+ Add institute' : '+ Add course'}
        onPress={() => navigation.navigate(mode === 'institutes' ? 'InstituteForm' : 'CourseForm', {})}
        style={{ marginTop: 12 }}
      />
    </View>
  );

  if (error) {
    return (
      <View style={s.container}>
        {header}
        <ErrorState message={error} onRetry={() => load(1)} />
      </View>
    );
  }

  const footer = loading ? <ActivityIndicator style={{ margin: 16 }} color={colors.primary} /> : undefined;

  return (
    <View style={s.container}>
      {header}
      {mode === 'institutes' ? (
        <FlatList
          data={institutes}
          keyExtractor={(i) => i._id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) =>
            renderRow(
              item.name,
              `${item.ownershipType} · ${item.district}`,
              () => navigation.navigate('InstituteForm', { id: item._id }),
              () => confirmDelete('institutes', item._id, item.name)
            )
          }
          ListEmptyComponent={loading ? undefined : <EmptyState message="No institutes yet." />}
          ListFooterComponent={footer}
        />
      ) : (
        <FlatList
          data={courses}
          keyExtractor={(c) => c._id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) =>
            renderRow(
              item.name,
              `${item.institute?.name ?? '—'} · NVQ ${item.nvqLevel} · ${formatFee(item.feeLkr)}`,
              () => navigation.navigate('CourseForm', { id: item._id }),
              () => confirmDelete('courses', item._id, item.name)
            )
          }
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (!loading && page < pages) load(page + 1);
          }}
          ListEmptyComponent={loading ? undefined : <EmptyState message="No courses yet." />}
          ListFooterComponent={footer}
        />
      )}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { padding: 16, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  title: { fontWeight: '700', color: colors.text },
  sub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  edit: { color: colors.primary, fontWeight: '700', marginLeft: 12 },
  del: { color: colors.danger, fontWeight: '700', marginLeft: 14 },
});
