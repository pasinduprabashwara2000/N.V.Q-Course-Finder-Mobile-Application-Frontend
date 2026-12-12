import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import api, { errorMessage } from '../api/client';
import InstituteCard from '../components/InstituteCard';
import { EmptyState, ErrorState } from '../components/StateViews';
import Dropdown from '../components/Dropdown';
import { Input } from '../components/UI';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { CourseFilters, Institute, TabScreenProps } from '../types';

export default function InstitutesScreen({ navigation }: TabScreenProps<'Institutes'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const [q, setQ] = useState('');
  const [ownership, setOwnership] = useState<string | null>(null);
  const [district, setDistrict] = useState<string | null>(null);
  const [districts, setDistricts] = useState<string[]>([]);
  const [items, setItems] = useState<Institute[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);

  useEffect(() => {
    api
      .get<CourseFilters>('/courses/filters')
      .then((r) => setDistricts(r.data.districts))
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<{ items: Institute[] }>('/institutes', {
        params: { q: q || undefined, ownershipType: ownership || undefined, district: district || undefined },
      });
      if (id === reqId.current) setItems(data.items);
    } catch (e) {
      if (id === reqId.current) setError(errorMessage(e));
    } finally {
      if (id === reqId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [q, ownership, district]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Input placeholder="Search institutes…" value={q} onChangeText={setQ} />
        <View style={s.row}>
          <View style={s.cell}>
            <Dropdown
              label="Institute type"
              allLabel="Any type"
              options={[
                { label: 'Government', value: 'Govt' },
                { label: 'Private', value: 'Private' },
              ]}
              value={ownership}
              onChange={setOwnership}
            />
          </View>
          <View style={s.cell}>
            <Dropdown
              label="District"
              allLabel="All districts"
              options={districts.map((d) => ({ label: d, value: d }))}
              value={district}
              onChange={setDistrict}
            />
          </View>
        </View>
      </View>

      {error && !items.length ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i._id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <InstituteCard institute={item} onPress={() => navigation.navigate('InstituteDetail', { id: item._id })} />
          )}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
          ListEmptyComponent={loading ? undefined : <EmptyState icon="business-outline" message="No institutes found." />}
          ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 16 }} color={colors.primary} /> : undefined}
        />
      )}
      {!loading && !error && items.length > 0 ? <Text style={s.footer}>{items.length} institutes</Text> : null}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    padding: 16,
    paddingBottom: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  row: { flexDirection: 'row', marginHorizontal: -4, marginTop: 8 },
  cell: { flex: 1, padding: 4 },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 12, paddingVertical: 6 },
});