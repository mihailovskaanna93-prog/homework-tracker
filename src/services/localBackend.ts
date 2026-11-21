/**
 * Режим предпросмотра (только dev-сервер без Supabase).
 * Данные хранятся в localStorage текущего браузера: аккаунты, профиль,
 * предметы и задания. Не используется в production-сборке.
 */
import type { Homework, Profile, Subject } from '../types';
import { AppError } from './errors';

interface LocalAccount {
  id: string;
  email: string;
  password: string;
  created_at: string;
}

interface LocalData {
  profile: Profile;
  subjects: Subject[];
  homework: Homework[];
}

const K_ACCOUNTS = 'ht.accounts';
const K_SESSION = 'ht.session';
const K_DATA = 'ht.data.';

const AUTH_EVENT = 'ht:auth';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function uuid(): string {
  return crypto.randomUUID();
}

function accounts(): LocalAccount[] {
  return read<LocalAccount[]>(K_ACCOUNTS, []);
}

function currentUserId(): string | null {
  return read<string | null>(K_SESSION, null);
}

function emitAuth(): void {
  window.dispatchEvent(new CustomEvent(AUTH_EVENT));
}

function dataKey(userId: string): string {
  return K_DATA + userId;
}

function emptyData(userId: string, username: string): LocalData {
  return {
    profile: {
      id: userId,
      username,
      theme: 'light',
      language: 'ru',
      date_format: 'dd.mm.yyyy',
      created_at: new Date().toISOString(),
    },
    subjects: [],
    homework: [],
  };
}

function readData(userId: string): LocalData {
  return read<LocalData>(dataKey(userId), emptyData(userId, 'User'));
}

function writeData(userId: string, data: LocalData): void {
  write(dataKey(userId), data);
}

// ---------- Auth ----------

export function localSignUp(email: string, password: string): { userId: string; username: string } {
  const list = accounts();
  const normalized = email.trim().toLowerCase();
  if (list.some((a) => a.email === normalized)) {
    throw new AppError('auth.emailExists');
  }
  const account: LocalAccount = {
    id: uuid(),
    email: normalized,
    password,
    created_at: new Date().toISOString(),
  };
  list.push(account);
  write(K_ACCOUNTS, list);
  const username = normalized.split('@')[0];
  writeData(account.id, emptyData(account.id, username));
  write(K_SESSION, account.id);
  emitAuth();
  return { userId: account.id, username };
}

export function localSignIn(email: string, password: string): string {
  const normalized = email.trim().toLowerCase();
  const account = accounts().find((a) => a.email === normalized);
  if (!account || account.password !== password) {
    throw new AppError('auth.invalidCredentials');
  }
  write(K_SESSION, account.id);
  emitAuth();
  return account.id;
}

export function localSignOut(): void {
  localStorage.removeItem(K_SESSION);
  emitAuth();
}

export function localSessionUserId(): string | null {
  const id = currentUserId();
  if (!id) return null;
  return accounts().some((a) => a.id === id) ? id : null;
}

export function localEmail(userId: string): string {
  return accounts().find((a) => a.id === userId)?.email ?? '';
}

export function localOnAuthChange(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener(AUTH_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(AUTH_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function localChangePassword(userId: string, password: string): void {
  const list = accounts();
  const account = list.find((a) => a.id === userId);
  if (!account) throw new AppError('auth.invalidCredentials');
  account.password = password;
  write(K_ACCOUNTS, list);
}

export function localDeleteAccount(userId: string): void {
  write(K_ACCOUNTS, accounts().filter((a) => a.id !== userId));
  localStorage.removeItem(dataKey(userId));
  localStorage.removeItem(K_SESSION);
  emitAuth();
}

// ---------- Profile ----------

export function localGetProfile(userId: string): Profile {
  return readData(userId).profile;
}

export function localUpdateProfile(userId: string, patch: Partial<Profile>): Profile {
  const data = readData(userId);
  data.profile = { ...data.profile, ...patch, id: userId };
  writeData(userId, data);
  return data.profile;
}

// ---------- Subjects ----------

export function localListSubjects(userId: string): Subject[] {
  return readData(userId).subjects;
}

export function localCreateSubject(userId: string, input: { name: string; color: string; icon: string }): Subject {
  const data = readData(userId);
  const subject: Subject = {
    id: uuid(),
    user_id: userId,
    name: input.name,
    color: input.color,
    icon: input.icon,
    created_at: new Date().toISOString(),
  };
  data.subjects.push(subject);
  writeData(userId, data);
  return subject;
}

export function localUpdateSubject(userId: string, id: string, patch: Partial<Subject>): Subject {
  const data = readData(userId);
  const subject = data.subjects.find((s) => s.id === id);
  if (!subject) throw new AppError('common.error');
  Object.assign(subject, patch, { id, user_id: userId });
  writeData(userId, data);
  return subject;
}

export function localDeleteSubject(userId: string, id: string): void {
  const data = readData(userId);
  data.subjects = data.subjects.filter((s) => s.id !== id);
  data.homework = data.homework.filter((h) => h.subject_id !== id);
  writeData(userId, data);
}

// ---------- Homework ----------

export function localListHomework(userId: string): Homework[] {
  return readData(userId).homework;
}

export function localCreateHomework(
  userId: string,
  input: {
    subject_id: string | null;
    title: string;
    description: string | null;
    due_date: string;
    status: Homework['status'];
    priority: Homework['priority'];
  }
): Homework {
  const data = readData(userId);
  const now = new Date().toISOString();
  const homework: Homework = {
    id: uuid(),
    user_id: userId,
    subject_id: input.subject_id,
    title: input.title,
    description: input.description,
    due_date: input.due_date,
    status: input.status,
    priority: input.priority,
    completed_at: input.status === 'completed' ? now : null,
    created_at: now,
    updated_at: now,
  };
  data.homework.push(homework);
  writeData(userId, data);
  return homework;
}

export function localUpdateHomework(userId: string, id: string, patch: Partial<Homework>): Homework {
  const data = readData(userId);
  const homework = data.homework.find((h) => h.id === id);
  if (!homework) throw new AppError('common.error');
  Object.assign(homework, patch, { id, user_id: userId, updated_at: new Date().toISOString() });
  if (homework.status === 'completed' && !homework.completed_at) {
    homework.completed_at = new Date().toISOString();
  }
  if (homework.status !== 'completed') homework.completed_at = null;
  writeData(userId, data);
  return homework;
}

export function localDeleteHomework(userId: string, id: string): void {
  const data = readData(userId);
  data.homework = data.homework.filter((h) => h.id !== id);
  writeData(userId, data);
}
