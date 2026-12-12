import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

export interface Institute {
  _id: string;
  name: string;
  ownershipType: 'Govt' | 'Private';
  district: string;
  phone?: string;
  website?: string;
  email?: string;
  address?: string;
  imageUrl?: string;
  ratingAvg?: number;
  ratingCount?: number;
}

export interface Course {
  _id: string;
  institute: Institute;
  name: string;
  sector: string;
  nvqLevel: number;
  durationMonths: number;
  feeLkr: number;
  imageUrl?: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment?: string;
  user: { _id: string; name: string } | null;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'User';
  isActive: boolean;
  savedCourses: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CourseFilters {
  sectors: string[];
  districts: string[];
  nvqLevels: number[];
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// ---- Navigation ----
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: undefined;
  CourseDetail: { id: string };
  InstituteDetail: { id: string };
  EditProfile: undefined;
  InstituteForm: { id?: string };
  CourseForm: { id?: string };
};

export type TabParamList = {
  Courses: undefined;
  Institutes: undefined;
  Saved: undefined;
  Admin: undefined;
  Profile: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;
