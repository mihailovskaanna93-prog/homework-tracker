import { useI18n } from '../hooks/useI18n';

interface Props {
  percent: number;
}

export function ProgressBar({ percent }: Props) {
  const { t } = useI18n();
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="progress">
      <div className="progress__head">
        <span>{t('dash.progress')}</span>
        <span className="progress__percent">{clamped}%</span>
      </div>
      <div
        className="progress__track"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t('dash.progress')}
      >
        <div
          className={`progress__fill${clamped >= 100 ? ' progress__fill--done' : ''}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
