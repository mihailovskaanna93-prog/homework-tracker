export type HomeworkStatus = 'not_started' | 'in_progress' | 'completed';
export type HomeworkPriority = 'low' | 'medium' | 'high';
export type Theme = 'light' | 'dark';
export type Language = 'ru' | 'en';
export type DateFormat = 'dd.mm.yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd';

export const HOMEWORK_STATUSES: HomeworkStatus[] = ['not_started', 'in_progress', 'completed'];
export const HOMEWORK_PRIORITIES: HomeworkPriority[] = ['low', 'medium', 'high'];

export interface Profile {
  id: string;
  username: string;
  theme: Theme;
  language: Language;
  date_format: DateFormat;
  created_at: string;
}

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon: string;
  created_at: string;
}

export interface Homework {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  description: string | null;
  due_date: string; // ISO TIMESTAMPTZ
  status: HomeworkStatus;
  priority: HomeworkPriority;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Домашнее задание с присоединённым предметом (левый join). */
export interface HomeworkWithSubject extends Homework {
  subject: Subject | null;
}

export interface Stats {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  overdue: number;
  percent: number;
}

export interface ActivityDay {
  /** YYYY-MM-DD в локальном поясе */
  date: string;
  count: number;
}

export interface SubjectShare {
  subject: Subject | null;
  total: number;
  completed: number;
  share: number;
}
