import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';
import type { RootStackParamList } from '../types';

/**
 * Save/unsave a course. Guests get a prompt to sign in; the course they tapped
 * is remembered and saved automatically once they sign in or sign up.
 */
export function useToggleSave() {
  const { user, toggleSave, setPendingSave } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return useCallback(
    async (courseId: string) => {
      if (!user) {
        Alert.alert('Sign in to save', 'Browsing is free. Create an account or sign in to save courses.', [
          { text: 'Not now', style: 'cancel' },
          {
            text: 'Sign in',
            onPress: () => {
              setPendingSave(courseId);
              navigation.navigate('Login');
            },
          },
        ]);
        return;
      }
      try {
        await toggleSave(courseId);
      } catch (e) {
        Alert.alert('Error', errorMessage(e));
      }
    },
    [user, toggleSave, setPendingSave, navigation]
  );
}
