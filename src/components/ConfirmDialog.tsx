import { useState } from 'react';
import { Modal } from './Modal';
import { useI18n } from '../hooks/useI18n';

interface Props {
  title?: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm(): void | Promise<void>;
  onCancel(): void;
}

/** Подтверждение удаления. */
export function ConfirmDialog({ title, message, confirmLabel, danger = true, onConfirm, onCancel }: Props) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={title ?? t('common.deleteConfirmTitle')}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn btn--secondary" onClick={onCancel}>
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className={`btn ${danger ? 'btn--danger' : ''}`}
            onClick={() => void handleConfirm()}
            disabled={busy}
          >
            {confirmLabel ?? t('common.delete')}
          </button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}
