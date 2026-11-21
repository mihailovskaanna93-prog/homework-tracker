import { useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, ClipboardList, ListTodo, Plus } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useData } from '../hooks/useData';
import { HomeworkCard } from '../components/HomeworkCard';
import { HomeworkModal } from '../components/HomeworkModal';
import { ProgressBar } from '../components/ProgressBar';
import { EmptyState } from '../components/EmptyState';
import { computeStats } from '../utils/stats';
import { formatLongDate } from '../utils/date';
import type { HomeworkWithSubject } from '../types';

export function Dashboard() {
  const { t, lang } = useI18n();
  const { homework, toggleHomeworkStatus, removeHomework, loading } = useData();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HomeworkWithSubject | null>(null);

  const now = new Date();
  const stats = useMemo(() => computeStats(homework, now), [homework]);

  const upcoming = useMemo(
    () =>
      [...homework]
        .filter((h) => h.status !== 'completed')
        .sort((a, b) => a.due_date.localeCompare(b.due_date))
        .slice(0, 5),
    [homework]
  );

  const latest = useMemo(
    () => [...homework].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5),
    [homework]
  );

  const greeting =
    now.getHours() < 12
      ? t('dash.greetingMorning')
      : now.getHours() < 18
        ? t('dash.greetingDay')
        : t('dash.greetingEvening');

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (hw: HomeworkWithSubject) => {
    setEditing(hw);
    setModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="dash__greeting">
        <h1>{greeting}!</h1>
        <span className="dash__date">{formatLongDate(now, lang)}</span>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-card__label">
            <ClipboardList size={15} aria-hidden="true" />
            {t('dash.total')}
          </span>
          <span className="stat-card__value">{stats.total}</span>
        </div>
        <div className="stat-card stat-card--success">
          <span className="stat-card__label">
            <CheckCircle2 size={15} aria-hidden="true" />
            {t('dash.completed')}
          </span>
          <span className="stat-card__value">{stats.completed}</span>
        </div>
        <div className="stat-card stat-card--warning">
          <span className="stat-card__label">
            <ListTodo size={15} aria-hidden="true" />
            {t('dash.remaining')}
          </span>
          <span className="stat-card__value">{stats.total - stats.completed}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">
            <CalendarClock size={15} aria-hidden="true" />
            {t('stats.overdue')}
          </span>
          <span className={`stat-card__value${stats.overdue > 0 ? ' stat-card--danger' : ''}`}>
            {stats.overdue}
          </span>
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <ProgressBar percent={stats.percent} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <button type="button" className="btn" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          {t('dash.addHomework')}
        </button>
      </div>

      <div className="dash__columns">
        <section className="card" style={{ padding: 16 }}>
          <div className="card__title">{t('dash.upcoming')}</div>
          {loading ? (
            <div className="form-hint">{t('common.loading')}</div>
          ) : upcoming.length === 0 ? (
            <EmptyState title="dash.emptyUpcoming" icon={CalendarClock} />
          ) : (
            <div className="list">
              {upcoming.map((hw) => (
                <HomeworkCard
                  key={hw.id}
                  homework={hw}
                  onToggle={(h) => void toggleHomeworkStatus(h)}
                  onEdit={openEdit}
                  onDelete={(h) => void removeHomework(h.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="card" style={{ padding: 16 }}>
          <div className="card__title">{t('dash.latest')}</div>
          {loading ? (
            <div className="form-hint">{t('common.loading')}</div>
          ) : latest.length === 0 ? (
            <EmptyState title="dash.emptyLatest" icon={ClipboardList} />
          ) : (
            <div className="list">
              {latest.map((hw) => (
                <HomeworkCard
                  key={hw.id}
                  homework={hw}
                  onToggle={(h) => void toggleHomeworkStatus(h)}
                  onEdit={openEdit}
                  onDelete={(h) => void removeHomework(h.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {modalOpen && (
        <HomeworkModal
          initial={editing}
          onSaved={() => setModalOpen(false)}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
