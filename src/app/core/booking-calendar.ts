/**
 * Date helpers for the booking calendar. Slots arrive as UTC ISO strings and are always shown in
 * Budapest time, whatever the visitor's own time zone is.
 */
export const TIME_ZONE = 'Europe/Budapest';

export interface CalendarDay {
  /** 'YYYY-MM-DD' in Budapest. */
  key: string;
  day: number;
}

const keyFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });

/** 'YYYY-MM-DD' of an instant in Budapest. */
export function dayKey(instant: string | Date): string {
  const p = Object.fromEntries(keyFormat.formatToParts(new Date(instant)).map((x) => [x.type, x.value]));
  return `${p['year']}-${p['month']}-${p['day']}`;
}

/** Slots grouped by Budapest day, in the order they arrived. */
export function groupByDay(slots: readonly string[]): Map<string, string[]> {
  const days = new Map<string, string[]>();
  for (const slot of slots) {
    const key = dayKey(slot);
    days.set(key, [...(days.get(key) ?? []), slot]);
  }
  return days;
}

/** 'YYYY-MM' moved by some months. */
export function addMonths(month: string, count: number): string {
  const [year, m] = month.split('-').map(Number);
  return new Date(Date.UTC(year, m - 1 + count, 1)).toISOString().slice(0, 7);
}

/** Weeks (Monday first) of a 'YYYY-MM' month; null = empty cell before the 1st or after the last day. */
export function monthWeeks(month: string): (CalendarDay | null)[][] {
  const [year, m] = month.split('-').map(Number);
  const leading = (new Date(Date.UTC(year, m - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const cells: (CalendarDay | null)[] = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= length; day++) cells.push({ key: `${month}-${String(day).padStart(2, '0')}`, day });
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
