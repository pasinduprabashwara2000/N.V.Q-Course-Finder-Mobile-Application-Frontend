import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import CoursesScreen from '../screens/CoursesScreen';
import CourseDetailScreen from '../screens/CourseDetailScreen';
import InstitutesScreen from '../screens/InstitutesScreen';
import InstituteDetailScreen from '../screens/InstituteDetailScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import AdminScreen from '../screens/AdminScreen';
import InstituteFormScreen from '../screens/InstituteFormScreen';
import CourseFormScreen from '../screens/CourseFormScreen';
import SavedScreen from '../screens/SavedScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useTheme } from '../context/ThemeContext';
import type { RootStackParamList, TabParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

const icons: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
  Courses: 'school',
  Institutes: 'business',
  Saved: 'bookmark',
  Admin: 'construct',
  Profile: 'person',
};

function MainTabs() {
  const { user } = useAuth();
  const { colors, isDark, toggle } = useTheme();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        headerStyle: { backgroundColor: colors.header },
        headerTintColor: '#fff',
        headerRight: () => (
          <Pressable onPress={toggle} hitSlop={12} style={{ marginRight: 16 }}>
            <Ionicons name={isDark ? 'sunny' : 'moon'} size={22} color="#fff" />
          </Pressable>
        ),
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
      })}
    >
      <Tabs.Screen name="Courses" component={CoursesScreen} options={{ title: 'NVQ Courses' }} />
      <Tabs.Screen name="Institutes" component={InstitutesScreen} options={{ title: 'Institutes' }} />
      <Tabs.Screen name="Saved" component={SavedScreen} />
      {user?.role === 'Admin' ? <Tabs.Screen name="Admin" component={AdminScreen} options={{ title: 'Manage' }} /> : null}
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ title: user ? 'Profile' : 'Account' }} />
    </Tabs.Navigator>
  );
}

export default function RootNavigator() {
  const { booting } = useAuth();
  const { colors, isDark } = useTheme();
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.border,
    },
  };

  if (booting) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Everyone lands on the course list. Login/Register are modals opened only
  // when a guest tries to save a course (or taps Sign in on the Account tab).
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerTintColor: colors.primaryDark }}>
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="CourseDetail" component={CourseDetailScreen} options={{ title: 'Course' }} />
        <Stack.Screen name="InstituteDetail" component={InstituteDetailScreen} options={{ title: 'Institute' }} />
        <Stack.Screen name="InstituteForm" component={InstituteFormScreen} />
        <Stack.Screen name="CourseForm" component={CourseFormScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit profile' }} />
        <Stack.Group screenOptions={{ presentation: 'modal' }}>
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign in' }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create account' }} />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
