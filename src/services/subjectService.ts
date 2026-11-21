/**
 * CRUD предметов: Supabase или локальный режим предпросмотра.
 */
import {
  localCreateSubject,
  localDeleteSubject,
  localListSubjects,
  localUpdateSubject,
} from './localBackend';
import { backendMode, getSupabase } from './supabase';
import type { Subject } from '../types';
import { AppError } from './errors';

const COLUMNS = 'id, user_id, name, color, icon, created_at';

export async function listSubjects(userId: string): Promise<Subject[]> {
  if (backendMode === 'local') {
    return localListSubjects(userId);
  }
  const { data, error } = await getSupabase()
    .from('subjects')
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('name');
  if (error) throw new AppError('common.error');
  return (data ?? []) as Subject[];
}

export async function createSubject(
  userId: string,
  input: { name: string; color: string; icon: string }
): Promise<Subject> {
  if (backendMode === 'local') {
    return localCreateSubject(userId, input);
  }
  const { data, error } = await getSupabase()
    .from('subjects')
    .insert({ user_id: userId, ...input })
    .select(COLUMNS)
    .single();
  if (error) throw new AppError('common.error');
  return data as Subject;
}

export async function updateSubject(
  userId: string,
  id: string,
  patch: Partial<Pick<Subject, 'name' | 'color' | 'icon'>>
): Promise<Subject> {
  if (backendMode === 'local') {
    return localUpdateSubject(userId, id, patch);
  }
  const { data, error } = await getSupabase()
    .from('subjects')
    .update(patch)
    .eq('id', id)
    .eq('user_id', userId)
    .select(COLUMNS)
    .single();
  if (error) throw new AppError('common.error');
  return data as Subject;
}

export async function deleteSubject(userId: string, id: string): Promise<void> {
  if (backendMode === 'local') {
    localDeleteSubject(userId, id);
    return;
  }
  const { error } = await getSupabase()
    .from('subjects')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new AppError('common.error');
}
