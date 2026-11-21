import { useMemo, useState } from 'react';
import { ArrowDownAZ, ArrowUpZA, Plus, Search } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useData } from '../hooks/useData';
import { HomeworkCard } from '../components/HomeworkCard';
import { HomeworkModal } from '../components/HomeworkModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import type { HomeworkStatus, HomeworkWithSubject } from '../types';

export function HomeworkPage() {
  const { t } = useI18n();
  const { homework, subjects, loading, error, reload, toggleHomeworkStatus, removeHomework } =
    useData();

  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | HomeworkStatus>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [hideCompleted, setHideCompleted] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HomeworkWithSubject | null>(null);
  const [deleting, setDeleting] = useState<HomeworkWithSubject | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = homework.filter((hw) => {
      if (q && !hw.title.toLowerCase().includes(q)) return false;
      if (subjectFilter && hw.subject_id !== subjectFilter) return false;
      if (statusFilter && hw.status !== statusFilter) return false;
      if (hideCompleted && hw.status === 'completed') return false;
      return true;
    });
    list.sort((a, b) =>
      sortAsc ? a.due_date.localeCompare(b.due_date) : b.due_date.localeCompare(a.due_date)
    );
    return list;
  }, [homework, query, subjectFilter, statusFilter, hideCompleted, sortAsc]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={() => void reload()} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="page-head">
        <h1>{t('hw.title')}</h1>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} aria-hidden="true" />
          {t('common.add')}
        </button>
      </div>

      <div className="toolbar">
        <div className="toolbar__search">
          <Search size={16} className="toolbar__search-icon" aria-hidden="true" />
          <input
            className="input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('hw.searchPlaceholder')}
            aria-label={t('common.search')}
          />
        </div>

        <select
          className="select"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label={t('hw.filterSubject')}
        >
          <option value="">{t('hw.filterSubject')}: {t('common.all')}</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as '' | HomeworkStatus)}
          aria-label={t('hw.filterStatus')}
        >
          <option value="">{t('hw.filterStatus')}: {t('common.all')}</option>
          <option value="not_started">{t('status.not_started')}</option>
          <option value="in_progress">{t('status.in_progress')}</option>
          <option value="completed">{t('status.completed')}</option>
        </select>

        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => setSortAsc((v) => !v)}
          title={t('hw.sortByDate')}
          aria-label={sortAsc ? t('hw.sortAsc') : t('hw.sortDesc')}
        >
          {sortAsc ? <ArrowDownAZ size={16} /> : <ArrowUpZA size={16} />}
          {t('hw.sortByDate')}
        </button>

        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setHideCompleted((v) => !v)}
          aria-pressed={hideCompleted}
        >
          {hideCompleted ? t('hw.showCompleted') : t('hw.hideCompleted')}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: 8 }}>
          <EmptyState title="hw.empty" hint="hw.emptyHint" />
        </div>
      ) : (
        <div className="list">
          {filtered.map((hw) => (
            <HomeworkCard
              key={hw.id}
              homework={hw}
              onToggle={(h) => void toggleHomeworkStatus(h)}
              onEdit={(h) => {
                setEditing(h);
                setModalOpen(true);
              }}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <HomeworkModal
          initial={editing}
          onSaved={() => setModalOpen(false)}
          onClose={() => setModalOpen(false)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={t('common.deleteHomework', { name: deleting.title })}
          onConfirm={async () => {
            await removeHomework(deleting.id);
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
