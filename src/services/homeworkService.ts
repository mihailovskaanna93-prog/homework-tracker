/**
 * CRUD домашних заданий: Supabase или локальный режим предпросмотра.
 */
import {
  localCreateHomework,
  localDeleteHomework,
  localListHomework,
  localListSubjects,
  localUpdateHomework,
} from './localBackend';
import { backendMode, getSupabase } from './supabase';
import type { Homework, HomeworkWithSubject, Subject } from '../types';
import { AppError } from './errors';

const COLUMNS = 'id, user_id, subject_id, title, description, due_date, status, priority, completed_at, created_at, updated_at';

export interface HomeworkInput {
  subject_id: string | null;
  title: string;
  description: string | null;
  due_date: string;
  status: Homework['status'];
  priority: Homework['priority'];
}

function joinSubjects(homework: Homework[], subjects: Subject[]): HomeworkWithSubject[] {
  const byId = new Map(subjects.map((s) => [s.id, s]));
  return homework.map((h) => ({ ...h, subject: h.subject_id ? (byId.get(h.subject_id) ?? null) : null }));
}

export async function listHomework(userId: string): Promise<HomeworkWithSubject[]> {
  if (backendMode === 'local') {
    return joinSubjects(localListHomework(userId), localListSubjects(userId));
  }
  const { data, error } = await getSupabase()
    .from('homework')
    .select(`${COLUMNS}, subject:subjects(*)`)
    .eq('user_id', userId)
    .order('due_date');
  if (error) throw new AppError('common.error');
  // PostgREST отдаёт subject как объект (one-to-one по FK), тип объявляет any[].
  return (data ?? []) as unknown as HomeworkWithSubject[];
}

export async function createHomework(userId: string, input: HomeworkInput): Promise<void> {
  if (backendMode === 'local') {
    localCreateHomework(userId, input);
    return;
  }
  const { error } = await getSupabase().from('homework').insert({ user_id: userId, ...input });
  if (error) throw new AppError('common.error');
}

export async function updateHomework(
  userId: string,
  id: string,
  patch: Partial<HomeworkInput> & { completed_at?: string | null }
): Promise<void> {
  if (backendMode === 'local') {
    localUpdateHomework(userId, id, patch);
    return;
  }
  const { error } = await getSupabase()
    .from('homework')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new AppError('common.error');
}

export async function deleteHomework(userId: string, id: string): Promise<void> {
  if (backendMode === 'local') {
    localDeleteHomework(userId, id);
    return;
  }
  const { error } = await getSupabase()
    .from('homework')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new AppError('common.error');
}
