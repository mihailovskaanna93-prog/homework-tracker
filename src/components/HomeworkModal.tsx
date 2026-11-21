import { useState, type FormEvent } from 'react';
import { Modal } from './Modal';
import { useI18n } from '../hooks/useI18n';
import { useData } from '../hooks/useData';
import {
  HOMEWORK_PRIORITIES,
  HOMEWORK_STATUSES,
  type HomeworkPriority,
  type HomeworkStatus,
  type HomeworkWithSubject,
} from '../types';
import { dueDateOnly, toLocalISO } from '../utils/date';

interface Props {
  /** Редактирование: передаётся существующее задание; иначе — создание. */
  initial?: HomeworkWithSubject | null;
  /** Предзаполненная дата (календарь). */
  defaultDate?: string;
  onSaved(): void;
  onClose(): void;
}

export function HomeworkModal({ initial, defaultDate, onSaved, onClose }: Props) {
  const { t } = useI18n();
  const { subjects, addHomework, editHomework } = useData();

  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [subjectId, setSubjectId] = useState(initial?.subject_id ?? '');
  const [dueDate, setDueDate] = useState(() => {
    if (initial) return toLocalISO(dueDateOnly(initial.due_date));
    return defaultDate ?? toLocalISO(new Date());
  });
  const [status, setStatus] = useState<HomeworkStatus>(initial?.status ?? 'not_started');
  const [priority, setPriority] = useState<HomeworkPriority>(initial?.priority ?? 'medium');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t('hw.titleRequired'));
      return;
    }
    if (!dueDate) {
      setError(t('hw.dueDateRequired'));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const payload = {
        subject_id: subjectId || null,
        title: title.trim(),
        description: description.trim() || null,
        due_date: dueDate,
        status,
        priority,
      };
      if (initial) {
        await editHomework(initial.id, payload);
      } else {
        await addHomework(payload);
      }
      onSaved();
    } catch {
      setError(t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial ? t('hw.editTitle') : t('hw.addTitle')} onClose={onClose}>
      <form className="modal__body" onSubmit={(e) => void handleSubmit(e)} style={{ gap: 14 }}>
        <div className="field">
          <label className="field__label" htmlFor="hw-title">
            {t('common.name')} *
          </label>
          <input
            id="hw-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('hw.titlePlaceholder')}
            maxLength={200}
            autoFocus
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="hw-desc">
            {t('common.description')}
          </label>
          <textarea
            id="hw-desc"
            className="textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('hw.descriptionPlaceholder')}
            maxLength={2000}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="hw-subject">
            {t('common.subject')}
          </label>
          <select
            id="hw-subject"
            className="select"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
          >
            <option value="">{t('common.noSubject')}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="hw-date">
            {t('common.dueDate')} *
          </label>
          <input
            id="hw-date"
            className="input"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="field">
            <label className="field__label" htmlFor="hw-status">
              {t('common.status')}
            </label>
            <select
              id="hw-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value as HomeworkStatus)}
            >
              {HOMEWORK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(`status.${s}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="hw-priority">
              {t('common.priority')}
            </label>
            <select
              id="hw-priority"
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as HomeworkPriority)}
            >
              {HOMEWORK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {t(`priority.${p}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="modal__footer" style={{ marginTop: 4 }}>
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn" disabled={busy}>
            {t('common.save')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
