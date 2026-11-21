import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useData } from '../hooks/useData';
import { Calendar, homeworkForDay } from '../components/Calendar';
import { HomeworkCard } from '../components/HomeworkCard';
import { HomeworkModal } from '../components/HomeworkModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { formatDate, toLocalISO } from '../utils/date';
import type { HomeworkWithSubject } from '../types';

export function CalendarPage() {
  const { t, dateFormat } = useI18n();
  const { homework, toggleHomeworkStatus, removeHomework } = useData();

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(today);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HomeworkWithSubject | null>(null);
  const [deleting, setDeleting] = useState<HomeworkWithSubject | null>(null);

  const dayHomework = useMemo(() => homeworkForDay(homework, selected), [homework, selected]);

  const goPrev = () => {
    const d = new Date(year, month - 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const goNext = () => {
    const d = new Date(year, month + 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="cal-layout">
        <div className="card" style={{ padding: 16 }}>
          <Calendar
            year={year}
            month={month}
            homework={homework}
            selected={selected}
            onPrev={goPrev}
            onNext={goNext}
            onSelect={(day) => {
              setSelected(day);
              // Переход месяца при выборе дня соседнего месяца.
              if (day.getMonth() !== month) {
                setYear(day.getFullYear());
                setMonth(day.getMonth());
              }
            }}
          />
        </div>

        <aside className="card day-panel">
          <div className="card__title" style={{ marginBottom: 0 }}>
            {t('cal.tasksOn', { date: formatDate(selected, dateFormat) })}
          </div>

          {dayHomework.length === 0 ? (
            <EmptyState title="cal.noTasks" />
          ) : (
            <div className="list">
              {dayHomework.map((hw) => (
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

          <button type="button" className="btn btn--secondary btn--sm" onClick={openCreate}>
            <Plus size={15} aria-hidden="true" />
            {t('cal.addForDay')}
          </button>
        </aside>
      </div>

      {modalOpen && (
        <HomeworkModal
          initial={editing}
          defaultDate={toLocalISO(selected)}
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
