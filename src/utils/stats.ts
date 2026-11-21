import type { ActivityDay, Homework, Stats, Subject, SubjectShare } from '../types';
import { addDays, isOverdue, localISODate, startOfDay, parseISOToLocal } from './date';

export function computeStats(homework: Homework[], now: Date): Stats {
  const total = homework.length;
  const completed = homework.filter((h) => h.status === 'completed').length;
  const inProgress = homework.filter((h) => h.status === 'in_progress').length;
  const notStarted = homework.filter((h) => h.status === 'not_started').length;
  const overdue = homework.filter((h) => isOverdue(h, now)).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, inProgress, notStarted, overdue, percent };
}

/** Выполненные задания по дням за последние `days` дней (включая сегодня). */
export function activityByDays(homework: Homework[], now: Date, days = 14): ActivityDay[] {
  const today = startOfDay(now);
  const counts = new Map<string, number>();
  for (const h of homework) {
    if (h.status !== 'completed' || !h.completed_at) continue;
    const key = localISODate(parseISOToLocal(h.completed_at));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const result: ActivityDay[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = addDays(today, -i);
    const key = localISODate(day);
    result.push({ date: key, count: counts.get(key) ?? 0 });
  }
  return result;
}

/** Доля заданий по предметам (включая «без предмета»), от большей к меньшей. */
export function subjectShares(homework: Homework[], subjects: Subject[]): SubjectShare[] {
  const total = homework.length;
  const bySubject = new Map<string, { total: number; completed: number }>();
  for (const h of homework) {
    const key = h.subject_id ?? 'none';
    const cur = bySubject.get(key) ?? { total: 0, completed: 0 };
    cur.total += 1;
    if (h.status === 'completed') cur.completed += 1;
    bySubject.set(key, cur);
  }
  const shares: SubjectShare[] = [];
  for (const s of subjects) {
    const cur = bySubject.get(s.id);
    if (!cur) continue;
    shares.push({
      subject: s,
      total: cur.total,
      completed: cur.completed,
      share: total === 0 ? 0 : cur.total / total,
    });
  }
  const none = bySubject.get('none');
  if (none) {
    shares.push({
      subject: null,
      total: none.total,
      completed: none.completed,
      share: total === 0 ? 0 : none.total / total,
    });
  }
  return shares.sort((a, b) => b.total - a.total);
}
