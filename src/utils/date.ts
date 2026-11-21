import type { DateFormat, Homework, Language } from '../types';

const MONTHS: Record<Language, string[]> = {
  ru: [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
  ],
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
};

const MONTHS_NOM: Record<Language, string[]> = {
  ru: [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
  ],
  en: MONTHS.en,
};

const WEEKDAYS_MIN: Record<Language, string[]> = {
  ru: ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'],
  en: ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'],
};

const WEEKDAYS_FULL: Record<Language, string[]> = {
  ru: ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};

/** Локальный YYYY-MM-DD (без сдвига UTC). */
export function toLocalISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

export function isSameDay(a: Date, b: Date): boolean {
  return toLocalISO(a) === toLocalISO(b);
}

export function parseISOToLocal(iso: string): Date {
  return new Date(iso);
}

/**
 * Разбор срока сдачи (день без времени).
 *
 * due_date хранится как TIMESTAMPTZ с UTC-полночью (или как 'YYYY-MM-DD' в режиме
 * предпросмотра). Обычный new Date() сдвинул бы день в отрицательных UTC-поясах,
 * поэтому дату берём напрямую из строки без конвертации часового пояса.
 */
export function dueDateOnly(iso: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return startOfDay(new Date(iso));
}

/** Форматирование даты в соответствии с настройкой date_format. */
export function formatDate(date: Date, format: DateFormat): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  switch (format) {
    case 'mm/dd/yyyy':
      return `${mm}/${dd}/${yyyy}`;
    case 'yyyy-mm-dd':
      return `${toLocalISO(date)}`;
    case 'dd.mm.yyyy':
    default:
      return `${dd}.${mm}.${yyyy}`;
  }
}

/** «7 ноября» / «November 7» */
export function formatLongDate(date: Date, lang: Language): string {
  return lang === 'ru'
    ? `${date.getDate()} ${MONTHS[lang][date.getMonth()]}`
    : `${MONTHS[lang][date.getMonth()]} ${date.getDate()}`;
}

export function formatMonthTitle(year: number, month: number, lang: Language): string {
  const names = MONTHS_NOM[lang];
  return lang === 'ru' ? `${names[month]} ${year}` : `${names[month]} ${year}`;
}

export function weekdayMin(indexMon0: number, lang: Language): string {
  return WEEKDAYS_MIN[lang][indexMon0];
}

export function weekdayFull(indexMon0: number, lang: Language): string {
  return WEEKDAYS_FULL[lang][indexMon0];
}

export function monthIndexName(month: number, lang: Language): string {
  return MONTHS_NOM[lang][month];
}

/**
 * Сетка месяца: 6 недель × 7 дней, неделя начинается с понедельника.
 * Каждая ячейка — дата первого дня недели (00:00).
 */
export function monthGrid(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const offsetMon0 = (first.getDay() + 6) % 7; // пн = 0
  const start = addDays(first, -offsetMon0);
  const weeks: Date[][] = [];
  let cursor = startOfDay(start);
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(cursor);
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/** Относительная метка срока: «сегодня», «завтра», «просрочено» или дата. */
export function dueLabel(
  dueISO: string,
  now: Date,
  lang: Language,
  format: DateFormat
): { text: string; tone: 'today' | 'tomorrow' | 'overdue' | 'future' } {
  const due = dueDateOnly(dueISO);
  const today = startOfDay(now);
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  if (diffDays < 0) return { text: lang === 'ru' ? 'просрочено' : 'overdue', tone: 'overdue' };
  if (diffDays === 0) return { text: lang === 'ru' ? 'сегодня' : 'today', tone: 'today' };
  if (diffDays === 1) return { text: lang === 'ru' ? 'завтра' : 'tomorrow', tone: 'tomorrow' };
  return { text: formatDate(due, format), tone: 'future' };
}

/** Просрочено: срок прошёл и статус не «выполнено». */
export function isOverdue(homework: Homework, now: Date): boolean {
  if (homework.status === 'completed') return false;
  return dueDateOnly(homework.due_date).getTime() < startOfDay(now).getTime();
}

/** YYYY-MM-DD в локальном поясе. */
export function localISODate(d: Date): string {
  return toLocalISO(d);
}

/** Число заданий на конкретный день (по дате due_date без сдвига пояса). */
export function isDueOn(homework: Homework, day: Date): boolean {
  return toLocalISO(dueDateOnly(homework.due_date)) === toLocalISO(day);
}
