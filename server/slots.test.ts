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
  it('skips weekends, Christmas and New Year', () => {
    const got = days(allSlots(new Date('2026-12-22T12:00:00Z')));
    for (const d of ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2027-01-01', '2027-01-02']) {
      expect(got, d).not.toContain(d);
    }
    expect(got).toContain('2026-12-28');
    expect(got).toContain('2027-01-04');
  });

  it('offers 16 half-hour slots a day, 9:00–17:00 Budapest time, in winter and in summer', () => {
    const winter = allSlots(new Date('2027-01-10T12:00:00Z')).filter((s) => s.startsWith('2027-01-12'));
    expect(winter).toHaveLength(16);
    expect(winter[0]).toBe('2027-01-12T08:00:00.000Z');
    expect(winter[15]).toBe('2027-01-12T15:30:00.000Z');
    const summer = allSlots(new Date('2027-07-04T12:00:00Z')).filter((s) => s.startsWith('2027-07-06'));
    expect(summer[0]).toBe('2027-07-06T07:00:00.000Z');
  });

  it('keeps 24 hours notice and the 30-day limit', () => {
    const now = new Date('2027-01-11T10:10:00Z'); // Monday 11:10 in Budapest
    const slots = allSlots(now);
    expect(slots[0]).toBe('2027-01-12T10:30:00.000Z');
    expect(days(slots).at(-1)).toBe('2027-02-10');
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
