/**
 * Сервис авторизации: Supabase Auth или локальный режим предпросмотра.
 */
import { AppError } from './errors';
import {
  localChangePassword,
  localDeleteAccount,
  localEmail,
  localGetProfile,
  localOnAuthChange,
  localSessionUserId,
  localSignIn,
  localSignOut,
  localSignUp,
  localUpdateProfile,
} from './localBackend';
import { backendMode, getSupabase } from './supabase';
import type { Profile } from '../types';

export interface AuthUser {
  id: string;
  email: string;
}

function mapAuthError(message: string): AppError {
  const m = message.toLowerCase();
  if (m.includes('already registered') || m.includes('already been registered')) {
    return new AppError('auth.emailExists');
  }
  if (m.includes('invalid login credentials')) return new AppError('auth.invalidCredentials');
  return new AppError('common.error');
}

export async function signUp(email: string, password: string, username: string): Promise<AuthUser> {
  if (backendMode === 'local') {
    const { userId } = localSignUp(email, password);
    // Имя пользователя из формы — в профиль локального аккаунта.
    localUpdateProfile(userId, { username });
    return { id: userId, email: email.trim().toLowerCase() };
  }
  if (backendMode === 'unconfigured') throw new AppError('setup.title');

  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { username } },
  });
  if (error) throw mapAuthError(error.message);
  const user = data.user;
  if (!user) throw new AppError('common.error');
  return { id: user.id, email: user.email ?? email };
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  if (backendMode === 'local') {
    const userId = localSignIn(email, password);
    return { id: userId, email: localEmail(userId) };
  }
  if (backendMode === 'unconfigured') throw new AppError('setup.title');

  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw mapAuthError(error.message);
  return { id: data.user.id, email: data.user.email ?? email };
}

export async function signOut(): Promise<void> {
  if (backendMode === 'local') {
    localSignOut();
    return;
  }
  if (backendMode === 'unconfigured') return;
  const { error } = await getSupabase().auth.signOut();
  if (error) throw new AppError('common.error');
}

/** Текущий пользователь или null (без сети, если сессии нет). */
export async function getCurrentUser(): Promise<AuthUser | null> {
  if (backendMode === 'local') {
    const id = localSessionUserId();
    return id ? { id, email: localEmail(id) } : null;
  }
  // Экран настройки: сессии нет, getSupabase() вызывать нельзя.
  if (backendMode === 'unconfigured') return null;
  const supabase = getSupabase();
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  return user ? { id: user.id, email: user.email ?? '' } : null;
}

export function onAuthChange(callback: () => void): () => void {
  if (backendMode === 'local') {
    return localOnAuthChange(callback);
  }
  if (backendMode === 'unconfigured') return () => undefined;
  const { data } = getSupabase().auth.onAuthStateChange(() => callback());
  return () => data.subscription.unsubscribe();
}

export async function changePassword(newPassword: string): Promise<void> {
  if (backendMode === 'local') {
    const id = localSessionUserId();
    if (!id) throw new AppError('auth.sessionExpired');
    localChangePassword(id, newPassword);
    return;
  }
  if (backendMode === 'unconfigured') throw new AppError('setup.title');
  const { error } = await getSupabase().auth.updateUser({ password: newPassword });
  if (error) throw new AppError('common.error');
}

export async function deleteAccount(): Promise<void> {
  if (backendMode === 'local') {
    const id = localSessionUserId();
    if (id) localDeleteAccount(id);
    return;
  }
  if (backendMode === 'unconfigured') throw new AppError('setup.title');
  const supabase = getSupabase();
  // Удаление выполняется SQL-функцией (security definer): запись в auth.users
  // каскадно удаляет профиль, предметы и задания. Клиентский auth.deleteUser()
  // требует service_role key и недопустим во frontend.
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw new AppError('common.error');
}

// ---------- Профиль ----------

export async function getProfile(userId: string): Promise<Profile> {
  if (backendMode === 'local') {
    return localGetProfile(userId);
  }
  if (backendMode === 'unconfigured') throw new AppError('setup.title');

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, theme, language, date_format, created_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new AppError('common.error');
  if (data) return data as Profile;

  // Профиль создаётся триггером при регистрации; если его нет — создаём с дефолтами.
  const fallback: Profile = {
    id: userId,
    username: 'User',
    theme: 'light',
    language: 'ru',
    date_format: 'dd.mm.yyyy',
    created_at: new Date().toISOString(),
  };
  const { data: created, error: insertError } = await supabase
    .from('profiles')
    .insert(fallback)
    .select('id, username, theme, language, date_format, created_at')
    .single();
  if (insertError) throw new AppError('common.error');
  return created as Profile;
}

export async function updateProfile(userId: string, patch: Partial<Profile>): Promise<Profile> {
  if (backendMode === 'local') {
    return localUpdateProfile(userId, patch);
  }
  if (backendMode === 'unconfigured') throw new AppError('setup.title');

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('id, username, theme, language, date_format, created_at')
    .single();
  if (error) throw new AppError('common.error');
  return data as Profile;
}
