/**
 * CRUD предметов: localStorage.
 */
import {
  localCreateSubject,
  localDeleteSubject,
  localListSubjects,
  localUpdateSubject,
} from './localBackend';
import type { Subject } from '../types';

export async function listSubjects(userId: string): Promise<Subject[]> {
  return localListSubjects(userId);
}

export async function createSubject(
  userId: string,
  input: { name: string; color: string; icon: string }
): Promise<Subject> {
  return localCreateSubject(userId, input);
}

export async function updateSubject(
  userId: string,
  id: string,
  patch: Partial<Pick<Subject, 'name' | 'color' | 'icon'>>
): Promise<Subject> {
  return localUpdateSubject(userId, id, patch);
}

export async function deleteSubject(userId: string, id: string): Promise<void> {
  localDeleteSubject(userId, id);
}
