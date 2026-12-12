/**
 * Сервис авторизации: аккаунты и сессии в localStorage (локальный backend).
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
import type { Profile } from '../types';

export interface AuthUser {
  id: string;
  email: string;
}

export async function signUp(email: string, password: string, username: string): Promise<AuthUser> {
  const { userId } = localSignUp(email, password);
  // Имя пользователя из формы — в профиль локального аккаунта.
  localUpdateProfile(userId, { username });
  return { id: userId, email: email.trim().toLowerCase() };
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const userId = localSignIn(email, password);
  return { id: userId, email: localEmail(userId) };
}

export async function signOut(): Promise<void> {
  localSignOut();
}

/** Текущий пользователь или null (сессия в localStorage). */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const id = localSessionUserId();
  return id ? { id, email: localEmail(id) } : null;
}

export function onAuthChange(callback: () => void): () => void {
  return localOnAuthChange(callback);
}

export async function changePassword(newPassword: string): Promise<void> {
  const id = localSessionUserId();
  if (!id) throw new AppError('auth.sessionExpired');
  localChangePassword(id, newPassword);
}

export async function deleteAccount(): Promise<void> {
  const id = localSessionUserId();
  if (id) localDeleteAccount(id);
}

// ---------- Профиль ----------

export async function getProfile(userId: string): Promise<Profile> {
  return localGetProfile(userId);
}

export async function updateProfile(userId: string, patch: Partial<Profile>): Promise<Profile> {
  return localUpdateProfile(userId, patch);
}
