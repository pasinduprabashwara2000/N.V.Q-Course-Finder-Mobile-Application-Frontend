import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToggleSave } from '../hooks/useToggleSave';
import CourseCard from '../components/CourseCard';
import { Chip, Input } from '../components/UI';
import { colors } from '../theme';
import type { Course, CourseFilters, Paginated, TabScreenProps } from '../types';

interface FilterRowProps<T extends string | number> {
  label: string;
  values: T[];
  value: T | null;
  setValue: (v: T | null) => void;
  render?: (v: T) => string;
}

function FilterRow<T extends string | number>({ label, values, value, setValue, render }: FilterRowProps<T>) {
  if (!values.length) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
      <Text style={s.rowLabel}>{label}</Text>
      {values.map((v) => (
        <Chip
          key={String(v)}
          label={render ? render(v) : String(v)}
          active={value === v}
          onPress={() => setValue(value === v ? null : v)}
        />
      ))}
    </ScrollView>
  );
}

export default function CoursesScreen({ navigation }: TabScreenProps<'Courses'>) {
  const { savedIds } = useAuth();
  const onToggle = useToggleSave();
  const [q, setQ] = useState('');
  const [sector, setSector] = useState<string | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [district, setDistrict] = useState<string | null>(null);
  const [options, setOptions] = useState<CourseFilters>({ sectors: [], districts: [], nvqLevels: [] });

  const [items, setItems] = useState<Course[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const reqId = useRef(0);

  useEffect(() => {
    api
      .get<CourseFilters>('/courses/filters')
      .then((r) => setOptions(r.data))
      .catch(() => {});
  }, []);

  const load = useCallback(
    async (nextPage = 1, replace = true) => {
      const id = ++reqId.current;
      setLoading(true);
      try {
        const { data } = await api.get<Paginated<Course>>('/courses', {
          params: {
            q: q || undefined,
            sector: sector || undefined,
            nvqLevel: level || undefined,
            district: district || undefined,
            page: nextPage,
            limit: 15,
          },
        });
        if (id !== reqId.current) return; // a newer request superseded this one
        setItems((prev) => (replace ? data.items : [...prev, ...data.items]));
        setPage(data.page);
        setPages(data.pages);
      } catch (e) {
        if (id === reqId.current) Alert.alert('Error', errorMessage(e));
      } finally {
        if (id === reqId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [q, sector, level, district]
  );

  // debounce search/filter changes
  useEffect(() => {
    const t = setTimeout(() => load(1, true), 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Input placeholder="Search courses…" value={q} onChangeText={setQ} />
        <FilterRow label="Sector" values={options.sectors} value={sector} setValue={setSector} />
        <FilterRow label="NVQ" values={options.nvqLevels} value={level} setValue={setLevel} render={(v) => `L${v}`} />
        <FilterRow label="District" values={options.districts} value={district} setValue={setDistrict} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i._id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <CourseCard
            course={item}
            saved={savedIds.includes(item._id)}
            onPress={() => navigation.navigate('CourseDetail', { id: item._id })}
            onToggleSave={() => onToggle(item._id)}
          />
        )}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (!loading && page < pages) load(page + 1, false);
        }}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          load(1, true);
        }}
        ListEmptyComponent={loading ? undefined : <Text style={s.empty}>No courses match your filters.</Text>}
        ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 16 }} color={colors.primary} /> : undefined}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    padding: 16,
    paddingBottom: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLabel: { alignSelf: 'center', marginRight: 8, color: colors.muted, fontSize: 12, fontWeight: '600' },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
});
