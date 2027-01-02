/**
 * Which consultation slots are free? Pure date logic – no Google, no AWS, so it is easy to test.
 *
 * All rules live in BOOKING_RULES. Times there are Budapest wall-clock times; everything that
 * leaves this file is UTC (ISO strings), so daylight saving time can't cause a one-hour shift.
 */
export const TIME_ZONE = 'Europe/Budapest';

/** One open period of a day: the first slot starts at `from`, the last one ends at `to`. */
export interface OpeningHours {
  from: number;
  to: number;
}

export const BOOKING_RULES = {
  /** Weekly opening hours. Keys: 0 = Sunday … 6 = Saturday (like Date#getUTCDay); a missing day is closed.
   *  A day can have several periods, in time order. */
  hours: {
    1: [{ from: 8, to: 20 }], // Monday
    2: [{ from: 8, to: 10 }, { from: 15, to: 20 }], // Tuesday
    3: [{ from: 8, to: 10 }, { from: 15, to: 20 }], // Wednesday
    4: [{ from: 12, to: 20 }], // Thursday
    5: [{ from: 8, to: 10 }, { from: 15, to: 20 }], // Friday
    6: [{ from: 9, to: 12 }], // Saturday
  } as Partial<Record<number, OpeningHours[]>>,
  slotMinutes: 30,
  /** Nobody can book sooner than this… */
  minNoticeHours: 24,
  /** …or further ahead than this. */
  maxDaysAhead: 30,
  /** Extra days off as 'YYYY-MM-DD'. (A "busy" all-day event in Google Calendar works too.) */
  closedDates: [] as string[],
};
export type BookingRules = typeof BOOKING_RULES;

/** Busy time range, ISO strings (the shape of Google's freeBusy answer). */
export interface Busy {
  start: string;
  end: string;
}

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const isoDate = (utcMs: number): string => new Date(utcMs).toISOString().slice(0, 10);

/** Easter Sunday (Gregorian calendar, "anonymous" algorithm) as UTC midnight. */
function easterSunday(year: number): number {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** Hungarian public holidays of a year as 'YYYY-MM-DD' (24 December is one since 2024). */
export function hungarianHolidays(year: number): Set<string> {
  const easter = easterSunday(year);
  return new Set([
    ...['01-01', '03-15', '05-01', '08-20', '10-23', '11-01', '12-24', '12-25', '12-26'].map((d) => `${year}-${d}`),
    isoDate(easter - 2 * DAY), // Good Friday
    isoDate(easter + DAY), // Easter Monday
    isoDate(easter + 50 * DAY), // Whit Monday
  ]);
}

const budapest = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** What a Budapest wall clock shows at this instant, written as if it were UTC. */
function wallClock(utcMs: number): number {
  const p = Object.fromEntries(budapest.formatToParts(utcMs).map((x) => [x.type, Number(x.value)]));
  return Date.UTC(p['year'], p['month'] - 1, p['day'], p['hour'], p['minute'], p['second']);
}

/** Budapest wall-clock time → real instant. Exact for working hours (the clock changes at 2–3 am). */
function toInstant(wallMs: number): number {
  const offset = wallClock(wallMs) - wallMs;
  return wallMs - offset;
}

/** Every slot the rules allow, busy or not. */
export function allSlots(now: Date, rules: BookingRules = BOOKING_RULES): string[] {
  const earliest = now.getTime() + rules.minNoticeHours * 60 * MINUTE;
  const today = Math.floor(wallClock(Math.floor(now.getTime() / 1000) * 1000) / DAY) * DAY;
  const slots: string[] = [];

  for (let i = 0; i <= rules.maxDaysAhead; i++) {
    const day = today + i * DAY;
    const date = isoDate(day);
    if (rules.closedDates.includes(date) || hungarianHolidays(new Date(day).getUTCFullYear()).has(date)) continue;

    for (const { from, to } of rules.hours[new Date(day).getUTCDay()] ?? []) {
      for (let m = from * 60; m + rules.slotMinutes <= to * 60; m += rules.slotMinutes) {
        const start = toInstant(day + m * MINUTE);
        if (start >= earliest) slots.push(new Date(start).toISOString());
      }
    }
  }
  return slots;
}

export function slotEnd(start: string, rules: BookingRules = BOOKING_RULES): string {
  return new Date(Date.parse(start) + rules.slotMinutes * MINUTE).toISOString();
}

/** Drops the slots that overlap a busy range. Touching ends (10:00–10:30, 10:30–11:00) are fine. */
export function freeSlots(slots: string[], busy: Busy[], rules: BookingRules = BOOKING_RULES): string[] {
  const ranges = busy.map((b) => [Date.parse(b.start), Date.parse(b.end)] as const);
  return slots.filter((slot) => {
    const start = Date.parse(slot);
    const end = start + rules.slotMinutes * MINUTE;
    return !ranges.some(([from, to]) => start < to && end > from);
  });
}
