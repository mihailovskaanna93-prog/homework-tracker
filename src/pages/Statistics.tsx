import { useMemo } from 'react';
import { ChartBar, ClipboardList } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useData } from '../hooks/useData';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { ProgressBar } from '../components/ProgressBar';
import { activityByDays, computeStats, subjectShares } from '../utils/stats';

export function Statistics() {
  const { t, lang } = useI18n();
  const { homework, subjects, loading, error, reload } = useData();

  const now = new Date();
  const stats = useMemo(() => computeStats(homework, now), [homework]);
  const activity = useMemo(() => activityByDays(homework, now), [homework]);
  const shares = useMemo(() => subjectShares(homework, subjects), [homework, subjects]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={() => void reload()} />;

  if (homework.length === 0) {
    return (
      <div className="card" style={{ padding: 8 }}>
        <EmptyState title="stats.empty" hint="stats.emptyHint" icon={ChartBar} />
      </div>
    );
  }

  const maxActivity = Math.max(1, ...activity.map((d) => d.count));
  const weekdayShort =
    lang === 'ru'
      ? ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']
      : ['su', 'mo', 'tu', 'we', 'th', 'fr', 'sa'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h1>{t('stats.title')}</h1>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-card__label">{t('stats.total')}</span>
          <span className="stat-card__value">{stats.total}</span>
        </div>
        <div className="stat-card stat-card--success">
          <span className="stat-card__label">{t('stats.completed')}</span>
          <span className="stat-card__value">{stats.completed}</span>
        </div>
        <div className="stat-card stat-card--warning">
          <span className="stat-card__label">{t('stats.inProgress')}</span>
          <span className="stat-card__value">{stats.inProgress}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">{t('stats.notStarted')}</span>
          <span className="stat-card__value">{stats.notStarted}</span>
        </div>
        <div className="stat-card stat-card--danger">
          <span className="stat-card__label">{t('stats.overdue')}</span>
          <span className="stat-card__value">{stats.overdue}</span>
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <ProgressBar percent={stats.percent} />
      </div>

      <section className="card" style={{ padding: 16 }}>
        <div className="card__title">{t('stats.activity')}</div>
        <div className="form-hint" style={{ marginBottom: 8 }}>
          {t('stats.activityHint')}
        </div>
        <div className="bars" role="img" aria-label={t('stats.activity')}>
          {activity.map((d) => {
            const date = new Date(d.date + 'T00:00:00');
            const height = d.count === 0 ? 3 : Math.round((d.count / maxActivity) * 100);
            return (
              <div key={d.date} className="bar-col" title={`${d.date}: ${d.count}`}>
                {d.count > 0 && <span className="bar-col__value">{d.count}</span>}
                <div
                  className={`bar-col__bar${d.count === 0 ? ' bar-col__bar--empty' : ''}`}
                  style={{ height: `${height}%` }}
                />
                <span className="bar-col__label">{weekdayShort[date.getDay()]}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card" style={{ padding: 16 }}>
        <div className="card__title">{t('stats.distribution')}</div>
        <div className="share-list">
          {shares.map((s) => (
            <div key={s.subject?.id ?? 'none'} className="share-row">
              <div className="share-row__head">
                <span className="share-row__name">
                  <span
                    className="hw-card__dot"
                    style={{ background: s.subject?.color ?? 'var(--text-secondary)' }}
                  />
                  {s.subject?.name ?? t('common.noSubject')}
                </span>
                <span className="share-row__count">
                  {s.total} · {Math.round(s.share * 100)}%
                </span>
              </div>
              <div className="share-row__track">
                <div
                  className="share-row__fill"
                  style={{
                    width: `${s.share * 100}%`,
                    background: s.subject?.color ?? 'var(--text-secondary)',
                    opacity: s.completed === s.total ? 1 : 0.55,
                  }}
                  title={`${s.completed}/${s.total} ${t('subj.done')}`}
                />
              </div>
            </div>
          ))}
        </div>
        {shares.length === 0 && (
          <div className="form-hint">
            <ClipboardList size={14} aria-hidden="true" />
          </div>
        )}
      </section>
    </div>
  );
}
