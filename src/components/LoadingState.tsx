import { useI18n } from '../hooks/useI18n';

export function LoadingState() {
  const { t } = useI18n();
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <div className="state__title">{t('common.loading')}</div>
    </div>
  );
}
