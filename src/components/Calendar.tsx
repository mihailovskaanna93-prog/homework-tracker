import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HomeworkWithSubject } from '../types';
import { useI18n } from '../hooks/useI18n';
import {
  dueDateOnly,
  isDueOn,
  isSameDay,
  monthGrid,
  monthIndexName,
  toLocalISO,
  weekdayMin,
} from '../utils/date';

interface Props {
  year: number;
  month: number; // 0-11
  homework: HomeworkWithSubject[];
  selected: Date;
  onPrev(): void;
  onNext(): void;
  onSelect(day: Date): void;
}

/** Месячная сетка: дни с заданиями помечены цветными точками предметов. */
export function Calendar({ year, month, homework, selected, onPrev, onNext, onSelect }: Props) {
  const { t, lang } = useI18n();
  const today = new Date();

  const weeks = useMemo(() => monthGrid(year, month), [year, month]);

  // Индекс заданий по локальной дате → быстрый доступ в ячейке.
  const byDay = useMemo(() => {
    const map = new Map<string, HomeworkWithSubject[]>();
    for (const hw of homework) {
      const key = toLocalISO(dueDateOnly(hw.due_date));
      const list = map.get(key);
      if (list) list.push(hw);
      else map.set(key, [hw]);
    }
    return map;
  }, [homework]);

  return (
    <div>
      <div className="page-head" style={{ marginBottom: 14 }}>
        <h1 style={{ textTransform: 'capitalize' }}>{monthIndexName(month, lang) + ' ' + year}</h1>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onPrev} aria-label={t('cal.prevMonth')}>
            <ChevronLeft size={16} />
            {t('cal.prevMonth')}
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onNext} aria-label={t('cal.nextMonth')}>
            {t('cal.nextMonth')}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="calendar" role="grid" aria-label={t('cal.title')}>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="calendar__weekday" role="columnheader">
            {weekdayMin(i, lang)}
          </div>
        ))}
        {weeks.flat().map((day) => {
          const key = toLocalISO(day);
          const dayHomework = byDay.get(key) ?? [];
          const inMonth = day.getMonth() === month;
          const isToday = isSameDay(day, today);
          const isSelected = isSameDay(day, selected);
          const dots = dayHomework.slice(0, 4);
          return (
            <button
              key={key}
              type="button"
              role="gridcell"
              className={[
                'calendar__day',
                inMonth ? '' : 'calendar__day--muted',
                isToday ? 'calendar__day--today' : '',
                isSelected ? 'calendar__day--selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onSelect(day)}
              aria-label={`${key}, ${t('cal.dayOf', { count: dayHomework.length })}`}
              aria-selected={isSelected}
            >
              <span className="calendar__daynum">{day.getDate()}</span>
              <span className="calendar__dots">
                {dots.map((hw) => (
                  <span
                    key={hw.id}
                    className="calendar__dot"
                    style={{ background: hw.subject?.color ?? 'var(--text-secondary)' }}
                  />
                ))}
              </span>
              {dayHomework.length > 0 && (
                <span className="calendar__count">{dayHomework.length}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Фильтр заданий выбранного дня. */
export function homeworkForDay(homework: HomeworkWithSubject[], day: Date): HomeworkWithSubject[] {
  return homework.filter((hw) => isDueOn(hw, day));
}
