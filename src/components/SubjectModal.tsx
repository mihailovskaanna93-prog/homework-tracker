import { useState, type FormEvent } from 'react';
import { Modal } from './Modal';
import { useI18n } from '../hooks/useI18n';
import { useData } from '../hooks/useData';
import { SUBJECT_COLORS, SUBJECT_ICONS, iconByName } from './SubjectCard';
import type { Subject } from '../types';

interface Props {
  initial?: Subject | null;
  onSaved(): void;
  onClose(): void;
}

export function SubjectModal({ initial, onSaved, onClose }: Props) {
  const { t } = useI18n();
  const { addSubject, editSubject } = useData();

  const [name, setName] = useState(initial?.name ?? '');
  const [color, setColor] = useState(initial?.color ?? SUBJECT_COLORS[0]);
  const [icon, setIcon] = useState(initial?.icon ?? 'Book');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('subj.nameRequired'));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const payload = { name: name.trim(), color, icon };
      if (initial) {
        await editSubject(initial.id, payload);
      } else {
        await addSubject(payload);
      }
      onSaved();
    } catch {
      setError(t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial ? t('subj.editTitle') : t('subj.addTitle')} onClose={onClose}>
      <form className="modal__body" onSubmit={(e) => void handleSubmit(e)} style={{ gap: 14 }}>
        <div className="field">
          <label className="field__label" htmlFor="subj-name">
            {t('common.name')} *
          </label>
          <input
            id="subj-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('subj.namePlaceholder')}
            maxLength={80}
            autoFocus
          />
        </div>

        <div className="field">
          <span className="field__label">{t('subj.pickColor')}</span>
          <div className="color-picker" role="radiogroup" aria-label={t('subj.pickColor')}>
            {SUBJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={c}
                className={`color-swatch${color === c ? ' color-swatch--active' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field__label">{t('subj.pickIcon')}</span>
          <div className="icon-picker" role="radiogroup" aria-label={t('subj.pickIcon')}>
            {Object.keys(SUBJECT_ICONS).map((name_) => {
              const OptionIcon = iconByName(name_);
              return (
                <button
                  key={name_}
                  type="button"
                  role="radio"
                  aria-checked={icon === name_}
                  aria-label={name_}
                  className={`icon-option${icon === name_ ? ' icon-option--active' : ''}`}
                  onClick={() => setIcon(name_)}
                >
                  <OptionIcon size={18} />
                </button>
              );
            })}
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
