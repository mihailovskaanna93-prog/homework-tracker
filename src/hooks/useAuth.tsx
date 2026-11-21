import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Profile } from '../types';
import {
  getCurrentUser,
  getProfile,
  onAuthChange,
  signIn as serviceSignIn,
  signOut as serviceSignOut,
  signUp as serviceSignUp,
  updateProfile as serviceUpdateProfile,
  type AuthUser,
} from '../services/authService';

interface AuthContextValue {
  /** null — пока определяется сессия. */
  user: AuthUser | null;
  profile: Profile | null;
  initializing: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string, username: string): Promise<void>;
  signOut(): Promise<void>;
  /** Локальное обновление профиля (тема/язык применяются сразу). */
  setProfile(patch: Partial<Profile>): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [initializing, setInitializing] = useState(true);

  const refresh = useCallback(async (authUser: AuthUser | null) => {
    setUser(authUser);
    if (!authUser) {
      setProfileState(null);
      return;
    }
    try {
      setProfileState(await getProfile(authUser.id));
    } catch {
      setProfileState(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const current = await getCurrentUser();
        if (!cancelled) await refresh(current);
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();
    const unsubscribe = onAuthChange(() => {
      void (async () => {
        const current = await getCurrentUser();
        if (!cancelled) await refresh(current);
      })();
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [refresh]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const authUser = await serviceSignIn(email, password);
      await refresh(authUser);
    },
    [refresh]
  );

  const signUp = useCallback(
    async (email: string, password: string, username: string) => {
      const authUser = await serviceSignUp(email, password, username);
      await refresh(authUser);
    },
    [refresh]
  );

  const signOut = useCallback(async () => {
    await serviceSignOut();
    await refresh(null);
  }, [refresh]);

  const setProfile = useCallback(
    async (patch: Partial<Profile>) => {
      // Оптимистично применяем к UI (тема/язык), затем сохраняем.
      setProfileState((prev) => (prev ? { ...prev, ...patch } : prev));
      const current = user;
      if (!current) return;
      try {
        const saved = await serviceUpdateProfile(current.id, patch);
        setProfileState(saved);
      } catch {
        // При ошибке оставляем оптимистичное значение; повторная попытка — на странице настроек.
      }
    },
    [user]
  );

  const value = useMemo(
    () => ({ user, profile, initializing, signIn, signUp, signOut, setProfile }),
    [user, profile, initializing, signIn, signUp, signOut, setProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
