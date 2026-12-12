import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api, { tokenStore, setUnauthorizedHandler } from '../api/client';
import type { AuthResponse, User } from '../types';

interface AuthContextValue {
  user: User | null;
  isGuest: boolean;
  booting: boolean;
  savedIds: string[];
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: { name?: string; password?: string; currentPassword?: string }) => Promise<void>;
  toggleSave: (courseId: string) => Promise<void>;
  /** Remember a course a guest tried to save; it is saved right after they sign in. */
  setPendingSave: (courseId: string | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [booting, setBooting] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const pendingSave = useRef<string | null>(null);

  const applyUser = (u: User | null, ids?: string[]) => {
    setUser(u);
    setSavedIds(ids ?? (u?.savedCourses || []).map(String));
  };

  const logout = useCallback(async () => {
    await tokenStore.clear();
    applyUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    (async () => {
      try {
        if (await tokenStore.get()) {
          const { data } = await api.get<{ user: User }>('/auth/me');
          applyUser(data.user);
        }
      } catch {
        await tokenStore.clear();
      } finally {
        setBooting(false);
      }
    })();
  }, [logout]);

  const handleAuthResponse = async ({ token, user: u }: AuthResponse) => {
    await tokenStore.set(token);
    let ids = (u.savedCourses || []).map(String);

    // Finish the save the guest started before signing in.
    const pending = pendingSave.current;
    pendingSave.current = null;
    if (pending && !ids.includes(pending)) {
      try {
        await api.post(`/users/me/saved/${pending}`);
        ids = [...ids, pending];
      } catch {
        // not fatal: the user is signed in, they can tap save again
      }
    }
    applyUser(u, ids);
  };

  const login = async (email: string, password: string) =>
    handleAuthResponse((await api.post<AuthResponse>('/auth/login', { email, password })).data);

  const register = async (name: string, email: string, password: string) =>
    handleAuthResponse((await api.post<AuthResponse>('/auth/register', { name, email, password })).data);

  const loginWithGoogle = async (idToken: string) =>
    handleAuthResponse((await api.post<AuthResponse>('/auth/google', { idToken })).data);

  const updateProfile = async (data: { name?: string; password?: string; currentPassword?: string }) => {
    const res = await api.patch<{ user: User }>('/users/me', data);
    setUser(res.data.user);
  };

  const toggleSave = async (courseId: string) => {
    if (!user) throw new Error('Sign in to save courses');
    const id = String(courseId);
    const isSaved = savedIds.includes(id);
    // optimistic update
    setSavedIds((prev) => (isSaved ? prev.filter((x) => x !== id) : [...prev, id]));
    try {
      if (isSaved) await api.delete(`/users/me/saved/${id}`);
      else await api.post(`/users/me/saved/${id}`);
    } catch (e) {
      setSavedIds((prev) => (isSaved ? [...prev, id] : prev.filter((x) => x !== id)));
      throw e;
    }
  };

  const setPendingSave = useCallback((courseId: string | null) => {
    pendingSave.current = courseId;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isGuest: !user,
      booting,
      savedIds,
      login,
      register,
      loginWithGoogle,
      logout,
      updateProfile,
      toggleSave,
      setPendingSave,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, booting, savedIds, logout, setPendingSave]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
