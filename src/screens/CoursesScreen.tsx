import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToggleSave } from '../hooks/useToggleSave';
import CourseCard from '../components/CourseCard';
import { EmptyState, ErrorState } from '../components/StateViews';
import Dropdown from '../components/Dropdown';
import { Input } from '../components/UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { Course, CourseFilters, Paginated, TabScreenProps } from '../types';

const OWNERSHIP = [
  { label: 'Government', value: 'Govt' },
  { label: 'Private', value: 'Private' },
];
const FEES = [50000, 100000, 150000, 250000].map((v) => ({ label: `Up to LKR ${v.toLocaleString('en-US')}`, value: v }));
const SORTS = [
  { label: 'Fee: low to high', value: 'feeAsc' },
  { label: 'Fee: high to low', value: 'feeDesc' },
  { label: 'Shortest duration', value: 'duration' },
  { label: 'NVQ level', value: 'level' },
];

export default function CoursesScreen({ navigation }: TabScreenProps<'Courses'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const { savedIds } = useAuth();
  const onToggle = useToggleSave();
  const [q, setQ] = useState('');
  const [sector, setSector] = useState<string | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [district, setDistrict] = useState<string | null>(null);
  const [ownership, setOwnership] = useState<string | null>(null);
  const [maxFee, setMaxFee] = useState<number | null>(null);
  const [sort, setSort] = useState<string | null>(null);
  const [options, setOptions] = useState<CourseFilters>({ sectors: [], districts: [], nvqLevels: [] });

  const [items, setItems] = useState<Course[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
      setError(null);
      try {
        const { data } = await api.get<Paginated<Course>>('/courses', {
          params: {
            q: q || undefined,
            sector: sector || undefined,
            nvqLevel: level || undefined,
            district: district || undefined,
            ownershipType: ownership || undefined,
            maxFee: maxFee || undefined,
            sort: sort || undefined,
            page: nextPage,
            limit: 15,
          },
        });
        if (id !== reqId.current) return; // a newer request superseded this one
        setItems((prev) => (replace ? data.items : [...prev, ...data.items]));
        setTotal(data.total);
        setPage(data.page);
        setPages(data.pages);
      } catch (e) {
        if (id === reqId.current) setError(errorMessage(e));
      } finally {
        if (id === reqId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [q, sector, level, district, ownership, maxFee, sort]
  );

  // debounce search/filter changes
  useEffect(() => {
    const t = setTimeout(() => load(1, true), 300);
    return () => clearTimeout(t);
  }, [load]);

  const hasFilters = Boolean(q || sector || level || district || ownership || maxFee);
  const clearAll = () => {
    setQ('');
    setSector(null);
    setLevel(null);
    setDistrict(null);
    setOwnership(null);
    setMaxFee(null);
    setSort(null);
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Input placeholder="Search courses…" value={q} onChangeText={setQ} />
        <View style={s.grid}>
          <View style={s.cell}>
            <Dropdown
              label="Sector"
              allLabel="All sectors"
              options={options.sectors.map((x) => ({ label: x, value: x }))}
              value={sector}
              onChange={setSector}
            />
          </View>
          <View style={s.cell}>
            <Dropdown
              label="NVQ level"
              allLabel="All levels"
              options={options.nvqLevels.map((n) => ({ label: `Level ${n}`, value: n }))}
              value={level}
              onChange={setLevel}
            />
          </View>
          <View style={s.cell}>
            <Dropdown
              label="District"
              allLabel="All districts"
              options={options.districts.map((x) => ({ label: x, value: x }))}
              value={district}
              onChange={setDistrict}
            />
          </View>
          <View style={s.cell}>
            <Dropdown label="Institute type" allLabel="Any type" options={OWNERSHIP} value={ownership} onChange={setOwnership} />
          </View>
          <View style={s.cell}>
            <Dropdown label="Max fee" allLabel="Any fee" options={FEES} value={maxFee} onChange={setMaxFee} />
          </View>
          <View style={s.cell}>
            <Dropdown label="Sort by" allLabel="Name (A–Z)" options={SORTS} value={sort} onChange={setSort} />
          </View>
        </View>
        <View style={s.countRow}>
          <Text style={s.count}>{loading && !items.length ? ' ' : `${total} course${total === 1 ? '' : 's'}`}</Text>
          {hasFilters ? (
            <Text style={s.clear} onPress={clearAll}>
              Clear filters
            </Text>
          ) : null}
        </View>
      </View>

      {error && !items.length ? (
        <ErrorState message={error} onRetry={() => load(1, true)} />
      ) : (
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
          ListEmptyComponent={loading ? undefined : <EmptyState message="No courses match your filters." />}
          ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 16 }} color={colors.primary} /> : undefined}
        />
      )}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    padding: 16,
    paddingBottom: 8,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4, marginTop: 8 },
  cell: { width: '50%', padding: 4 },
  rowLabel: { alignSelf: 'center', marginRight: 8, color: colors.muted, fontSize: 12, fontWeight: '600' },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  count: { color: colors.muted, fontSize: 12 },
  clear: { color: colors.primary, fontSize: 12, fontWeight: '700' },
});