import { Check, Pencil, Trash2 } from 'lucide-react';
import type { HomeworkWithSubject } from '../types';
import { useI18n } from '../hooks/useI18n';
import { dueDateOnly, dueLabel, isOverdue } from '../utils/date';

interface Props {
  homework: HomeworkWithSubject;
  onToggle(homework: HomeworkWithSubject): void;
  onEdit(homework: HomeworkWithSubject): void;
  onDelete(homework: HomeworkWithSubject): void;
}

export function HomeworkCard({ homework, onToggle, onEdit, onDelete }: Props) {
  const { t, lang, dateFormat } = useI18n();
  const now = new Date();
  const completed = homework.status === 'completed';
  const overdue = isOverdue(homework, now);
  const due = dueLabel(homework.due_date, now, lang, dateFormat);
  const subject = homework.subject;

  return (
    <article className={`hw-card${completed ? ' hw-card--completed' : ''}`}>
      <button
        type="button"
        className={`hw-card__check${completed ? ' hw-card__check--done' : ''}`}
        onClick={() => onToggle(homework)}
        aria-label={completed ? t('hw.markNotCompleted') : t('hw.markCompleted')}
        aria-pressed={completed}
      >
        {completed && <Check size={13} strokeWidth={3} />}
      </button>

      <div className="hw-card__body">
        <div className="hw-card__title">{homework.title}</div>
        {homework.description && <div className="hw-card__desc">{homework.description}</div>}
        <div className="hw-card__meta">
          {subject && (
            <span className="hw-card__subject">
              <span className="hw-card__dot" style={{ background: subject.color }} />
              {subject.name}
            </span>
          )}
          <span
            className={`badge ${
              completed
                ? 'badge--success'
                : overdue
                  ? 'badge--danger'
                  : due.tone === 'today' || due.tone === 'tomorrow'
                    ? 'badge--warning'
                    : 'badge--neutral'
            }`}
            title={dueDateOnly(homework.due_date).toLocaleDateString()}
          >
            {due.text}
          </span>
          <span className="badge badge--primary">{t(`priority.${homework.priority}`)}</span>
          {!completed && (
            <span className={`badge ${homework.status === 'in_progress' ? 'badge--warning' : 'badge--neutral'}`}>
              {t(`status.${homework.status}`)}
            </span>
          )}
        </div>
      </div>

      <div className="hw-card__actions">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onEdit(homework)}
          aria-label={t('common.edit')}
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          onClick={() => onDelete(homework)}
          aria-label={t('common.delete')}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
