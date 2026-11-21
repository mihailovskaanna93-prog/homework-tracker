import { useMemo } from 'react';
import {
  Book,
  Atom,
  Globe,
  Calculator,
  Palette,
  Music,
  Dumbbell,
  FlaskConical,
  Brain,
  Landmark,
  HeartPulse,
  Code,
  type LucideIcon,
} from 'lucide-react';
import type { Subject } from '../types';
import { useI18n } from '../hooks/useI18n';

/** Набор цветов предметов (из палитры дизайн-системы + нейтральные). */
export const SUBJECT_COLORS = [
  '#2563EB',
  '#16A34A',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#0891B2',
  '#DB2777',
  '#64748B',
];

/** Набор иконок предметов (лукр-иконки, хранятся как имя). */
export const SUBJECT_ICONS: Record<string, LucideIcon> = {
  Book,
  Atom,
  Globe,
  Calculator,
  Palette,
  Music,
  Dumbbell,
  FlaskConical,
  Brain,
  Landmark,
  HeartPulse,
  Code,
};

export function iconByName(name: string): LucideIcon {
  return SUBJECT_ICONS[name] ?? Book;
}

interface Props {
  subject: Subject;
  total: number;
  done: number;
  onEdit(subject: Subject): void;
  onDelete(subject: Subject): void;
}

export function SubjectCard({ subject, total, done, onEdit, onDelete }: Props) {
  const { t } = useI18n();
  const Icon = useMemo(() => iconByName(subject.icon), [subject.icon]);

  return (
    <div className="card subject-card">
      <div className="subject-card__head">
        <span className="subject-card__icon" style={{ background: subject.color }}>
          <Icon size={20} aria-hidden="true" />
        </span>
        <span className="subject-card__name">{subject.name}</span>
      </div>
      <div className="subject-card__stats">
        <span>
          <b>{total}</b> {t('subj.homeworks')}
        </span>
        <span>
          <b>{done}</b> {t('subj.done')}
        </span>
      </div>
      <div className="subject-card__actions">
        <button type="button" className="btn btn--secondary btn--sm" onClick={() => onEdit(subject)}>
          {t('common.edit')}
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => onDelete(subject)}>
          {t('common.delete')}
        </button>
      </div>
    </div>
  );
}
