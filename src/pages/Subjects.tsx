import { useMemo, useState } from 'react';
import { GraduationCap, Plus } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useData } from '../hooks/useData';
import { SubjectCard } from '../components/SubjectCard';
import { SubjectModal } from '../components/SubjectModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import type { Subject } from '../types';

export function Subjects() {
  const { t } = useI18n();
  const { homework, subjects, loading, error, reload, removeSubject } = useData();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);

  const counts = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const hw of homework) {
      if (!hw.subject_id) continue;
      const cur = map.get(hw.subject_id) ?? { total: 0, done: 0 };
      cur.total += 1;
      if (hw.status === 'completed') cur.done += 1;
      map.set(hw.subject_id, cur);
    }
    return map;
  }, [homework]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={() => void reload()} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="page-head">
        <h1>{t('subj.title')}</h1>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} aria-hidden="true" />
          {t('subj.add')}
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="card" style={{ padding: 8 }}>
          <EmptyState title="subj.empty" hint="subj.emptyHint" icon={GraduationCap} />
        </div>
      ) : (
        <div className="subject-grid">
          {subjects.map((s) => {
            const stat = counts.get(s.id) ?? { total: 0, done: 0 };
            return (
              <SubjectCard
                key={s.id}
                subject={s}
                total={stat.total}
                done={stat.done}
                onEdit={(subj) => {
                  setEditing(subj);
                  setModalOpen(true);
                }}
                onDelete={setDeleting}
              />
            );
          })}
        </div>
      )}

      {modalOpen && (
        <SubjectModal
          initial={editing}
          onSaved={() => setModalOpen(false)}
          onClose={() => setModalOpen(false)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={t('common.deleteSubject', { name: deleting.name })}
          onConfirm={async () => {
            await removeSubject(deleting.id);
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
