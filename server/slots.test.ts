import { describe, expect, it } from 'vitest';
import { allSlots, freeSlots, hungarianHolidays } from './slots';

const days = (slots: string[]) => [...new Set(slots.map((s) => s.slice(0, 10)))];

describe('hungarianHolidays', () => {
  it('knows the fixed and the Easter-based holidays', () => {
    const h = hungarianHolidays(2027);
    // Easter Sunday 2027 is 28 March.
    for (const d of ['2027-01-01', '2027-03-15', '2027-03-26', '2027-03-29', '2027-05-17', '2027-12-24']) {
      expect(h.has(d), d).toBe(true);
    }
    expect(hungarianHolidays(2026).has('2026-04-06')).toBe(true); // Easter Monday 2026
    expect(h.size).toBe(12);
  });
});

describe('allSlots', () => {
  it('skips Sundays, Christmas and New Year', () => {
    const got = days(allSlots(new Date('2026-12-22T12:00:00Z')));
    for (const d of ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2027-01-01', '2027-01-03']) {
      expect(got, d).not.toContain(d);
    }
    expect(got).toContain('2026-12-28');
    expect(got).toContain('2027-01-02'); // Saturday
  });

  // Budapest time is UTC+1 in winter. [day, slots, first start, last start]
  it.each([
    ['2027-01-11', 24, '07:00', '18:30'], // Monday 8–20
    ['2027-01-12', 14, '07:00', '18:30'], // Tuesday 8–10, 15–20
    ['2027-01-13', 14, '07:00', '18:30'], // Wednesday 8–10, 15–20
    ['2027-01-14', 16, '11:00', '18:30'], // Thursday 12–20
    ['2027-01-15', 14, '07:00', '18:30'], // Friday 8–10, 15–20
    ['2027-01-16', 6, '08:00', '10:30'], // Saturday 9–12
    ['2027-01-17', 0, undefined, undefined], // Sunday closed
  ])('keeps the opening hours of %s', (day, count, first, last) => {
    const got = allSlots(new Date('2027-01-08T12:00:00Z')).filter((s) => s.startsWith(day));
    expect(got).toHaveLength(count);
    expect(got[0]?.slice(11, 16)).toBe(first);
    expect(got.at(-1)?.slice(11, 16)).toBe(last);
  });

  it('leaves the gap between two periods closed', () => {
    const tuesday = allSlots(new Date('2027-01-08T12:00:00Z')).filter((s) => s.startsWith('2027-01-12'));
    expect(tuesday.slice(3, 5)).toEqual(['2027-01-12T08:30:00.000Z', '2027-01-12T14:00:00.000Z']); // 9:30, then 15:00
  });

  it('follows daylight saving time', () => {
    const summer = allSlots(new Date('2027-07-01T12:00:00Z')).filter((s) => s.startsWith('2027-07-05'));
    expect(summer[0]).toBe('2027-07-05T06:00:00.000Z'); // Monday 8:00 in Budapest
  });

  it('keeps 24 hours notice and the 30-day limit', () => {
    const slots = allSlots(new Date('2027-01-10T10:10:00Z')); // Sunday 11:10 in Budapest
    expect(slots[0]).toBe('2027-01-11T10:30:00.000Z');
    expect(days(slots).at(-1)).toBe('2027-02-09');
  });
});

describe('freeSlots', () => {
  const slots = ['2027-01-12T09:00:00.000Z', '2027-01-12T09:30:00.000Z', '2027-01-12T10:00:00.000Z'];

  it('drops overlapping slots only, also when Google answers with an offset', () => {
    expect(freeSlots(slots, [{ start: '2027-01-12T10:30:00+01:00', end: '2027-01-12T11:00:00+01:00' }])).toEqual([slots[0], slots[2]]);
    expect(freeSlots(slots, [{ start: '2027-01-12T09:15:00Z', end: '2027-01-12T09:45:00Z' }])).toEqual([slots[2]]);
  });

  it('drops the whole day for an all-day busy event', () => {
    expect(freeSlots(slots, [{ start: '2027-01-11T23:00:00Z', end: '2027-01-12T23:00:00Z' }])).toEqual([]);
  });
});
