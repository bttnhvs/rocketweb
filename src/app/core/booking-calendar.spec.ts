import { addMonths, dayKey, groupByDay, monthWeeks } from './booking-calendar';

describe('booking calendar helpers', () => {
  it('uses the Budapest day, not the UTC day', () => {
    expect(dayKey('2027-01-12T23:30:00.000Z')).toBe('2027-01-13');
    expect(dayKey('2027-01-12T09:00:00.000Z')).toBe('2027-01-12');
  });

  it('groups slots by day', () => {
    const days = groupByDay(['2027-01-12T09:00:00.000Z', '2027-01-12T09:30:00.000Z', '2027-01-13T09:00:00.000Z']);
    expect([...days.keys()]).toEqual(['2027-01-12', '2027-01-13']);
    expect(days.get('2027-01-12')).toHaveLength(2);
  });

  it('steps over the end of the year', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2027-01', -1)).toBe('2026-12');
  });

  it('builds full weeks starting on Monday', () => {
    const weeks = monthWeeks('2027-01'); // 1 January 2027 is a Friday
    expect(weeks[0].slice(0, 4)).toEqual([null, null, null, null]);
    expect(weeks[0][4]).toEqual({ key: '2027-01-01', day: 1 });
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  });
});
