import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToggleSave } from '../hooks/useToggleSave';
import CourseCard from '../components/CourseCard';
import SignInPrompt from '../components/SignInPrompt';
import type { Palette } from '../theme';
import { useThemedStyles } from '../context/ThemeContext';
import type { Course, TabScreenProps } from '../types';

export default function SavedScreen({ navigation }: TabScreenProps<'Saved'>) {
  const { colors, s } = useThemedStyles(makeStyles);
  const { user, savedIds } = useAuth();
  const onToggle = useToggleSave();
  const [items, setItems] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setItems([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      api
        .get<{ items: Course[] }>('/users/me/saved')
        .then((r) => setItems(r.data.items))
        .catch((e: unknown) => Alert.alert('Error', errorMessage(e)))
        .finally(() => setLoading(false));
    }, [user])
  );

  if (!user) {
    return (
      <SignInPrompt
        icon="bookmark-outline"
        title="Save courses for later"
        message="You can browse every course without an account. Sign in to save the ones you like and find them here."
      />
    );
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={items.filter((i) => savedIds.includes(i._id))}
        keyExtractor={(i) => i._id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <CourseCard
            course={item}
            saved
            onPress={() => navigation.navigate('CourseDetail', { id: item._id })}
            onToggleSave={() => onToggle(item._id)}
          />
        )}
        ListEmptyComponent={
          <Text style={s.empty}>No saved courses yet. Tap the bookmark on a course to save it.</Text>
        }
      />
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40, paddingHorizontal: 24 },
});
