/**
 * CRUD домашних заданий: localStorage.
 */
import {
  localCreateHomework,
  localDeleteHomework,
  localListHomework,
  localListSubjects,
  localUpdateHomework,
} from './localBackend';
import type { Homework, HomeworkWithSubject, Subject } from '../types';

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
  return joinSubjects(localListHomework(userId), localListSubjects(userId));
}

export async function createHomework(userId: string, input: HomeworkInput): Promise<void> {
  localCreateHomework(userId, input);
}

export async function updateHomework(
  userId: string,
  id: string,
  patch: Partial<HomeworkInput> & { completed_at?: string | null }
): Promise<void> {
  localUpdateHomework(userId, id, patch);
}

export async function deleteHomework(userId: string, id: string): Promise<void> {
  localDeleteHomework(userId, id);
}
