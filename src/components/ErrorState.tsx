import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { errorMessage } from '../services/errors';

interface Props {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: Props) {
  const { t } = useI18n();
  return (
    <div className="state" role="alert">
      <AlertTriangle size={36} className="state__icon" aria-hidden="true" />
      <div className="state__title">{errorMessage(error, t)}</div>
      {onRetry && (
        <button type="button" className="btn btn--secondary btn--sm" onClick={onRetry}>
          <RefreshCw size={14} aria-hidden="true" />
          {t('common.retry')}
        </button>
      )}
    </div>
  );
}
