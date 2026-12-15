import { describe, expect, it } from 'vitest';
import {
  addBSDays,
  addBSMonths,
  addBSYears,
  differenceInBSDays,
  endOfBSMonth,
  getTodayBS,
  parseBSDate,
  startOfBSMonth,
} from '../src';

// Keeps the values printed in README.md and EXAMPLE.md honest.
describe('documented examples', () => {
  it('parsing and today', () => {
    expect(parseBSDate('2082-01-12')).toEqual({ year: 2082, month: 1, day: 12 });
    expect(parseBSDate('२०८२/१/१२')).toEqual({ year: 2082, month: 1, day: 12 });
    expect(() => parseBSDate('2082-12-31')).toThrow(expect.objectContaining({ code: 'INVALID_DATE' }));
    expect(getTodayBS({ now: new Date('2025-04-24T18:15:00Z') })).toEqual({ year: 2082, month: 1, day: 12 });
    expect(getTodayBS({ now: new Date('2025-04-24T18:15:00Z'), timeZone: 'UTC' })).toEqual({
      year: 2082,
      month: 1,
      day: 11,
    });
  });

  it('arithmetic', () => {
    const start = { year: 2082, month: 1, day: 1 };
    expect(addBSDays(start, 7)).toEqual({ year: 2082, month: 1, day: 8 });
    expect(addBSMonths(start, 1)).toEqual({ year: 2082, month: 2, day: 1 });
    expect(addBSDays(start, -1)).toEqual({ year: 2081, month: 12, day: 31 });
    expect(addBSYears(start, 1)).toEqual({ year: 2083, month: 1, day: 1 });
    expect(addBSYears({ year: 2081, month: 2, day: 32 }, 1)).toEqual({ year: 2082, month: 2, day: 31 });
    expect(differenceInBSDays(addBSDays(start, 30), start)).toBe(30);
    expect(startOfBSMonth({ year: 2082, month: 1, day: 20 })).toEqual(start);
    expect(endOfBSMonth({ year: 2082, month: 1, day: 20 })).toEqual({ year: 2082, month: 1, day: 31 });
  });
});
