import { describe, expect, it } from 'vitest';
import {
  addBSDays,
  addBSYears,
  BSCalendarError,
  differenceInBSDays,
  endOfBSMonth,
  extendCalendarData,
  getTodayBS,
  MAX_BS_DATE,
  MIN_BS_DATE,
  parseBSDate,
  startOfBSMonth,
} from '../src';

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (error) {
    return error instanceof BSCalendarError ? error.code : 'not-a-BSCalendarError';
  }
  return undefined;
}

describe('addBSYears', () => {
  it('adds and subtracts whole years', () => {
    expect(addBSYears({ year: 2081, month: 5, day: 10 }, 2)).toEqual({ year: 2083, month: 5, day: 10 });
    expect(addBSYears({ year: 2081, month: 5, day: 10 }, -81)).toEqual({ year: 2000, month: 5, day: 10 });
  });

  it('clamps the day when the target month is shorter', () => {
    // Jestha 2081 has 32 days; Jestha 2082 has 31.
    expect(addBSYears({ year: 2081, month: 2, day: 32 }, 1)).toEqual({ year: 2082, month: 2, day: 31 });
  });

  it('rejects fractional counts and results outside the range', () => {
    expect(codeOf(() => addBSYears({ year: 2081, month: 1, day: 1 }, 1.5))).toBe('INVALID_DATE');
    expect(codeOf(() => addBSYears({ year: 2090, month: 1, day: 1 }, 1))).toBe('OUT_OF_RANGE');
    expect(codeOf(() => addBSYears({ year: 2000, month: 1, day: 1 }, -1))).toBe('OUT_OF_RANGE');
  });
});

describe('differenceInBSDays', () => {
  it('counts days between dates and is the inverse of addBSDays', () => {
    const start = { year: 2081, month: 12, day: 25 };
    for (const days of [0, 1, 7, 30, 365, 1000, -400]) {
      expect(differenceInBSDays(addBSDays(start, days), start)).toBe(days);
    }
    // 2000-01-01 is 1943-04-14 and 2082-01-12 is 2025-04-25: 29962 days apart.
    expect(differenceInBSDays({ year: 2082, month: 1, day: 12 }, MIN_BS_DATE)).toBe(29_962);
  });

  it('counts the whole supported range', () => {
    expect(differenceInBSDays(MAX_BS_DATE, MIN_BS_DATE)).toBeGreaterThan(33_000);
  });
});

describe('startOfBSMonth and endOfBSMonth', () => {
  it('returns the first and last days of the month', () => {
    expect(startOfBSMonth({ year: 2081, month: 2, day: 20 })).toEqual({ year: 2081, month: 2, day: 1 });
    expect(endOfBSMonth({ year: 2081, month: 2, day: 20 })).toEqual({ year: 2081, month: 2, day: 32 });
    expect(endOfBSMonth({ year: 2082, month: 12, day: 1 })).toEqual({ year: 2082, month: 12, day: 30 });
  });

  it('validates the input date', () => {
    expect(codeOf(() => endOfBSMonth({ year: 2081, month: 1, day: 40 }))).toBe('INVALID_DATE');
  });
});

describe('parseBSDate', () => {
  it('parses Latin and Devanagari digits with - or / separators', () => {
    const expected = { year: 2082, month: 1, day: 12 };
    expect(parseBSDate('2082-01-12')).toEqual(expected);
    expect(parseBSDate('2082/1/12')).toEqual(expected);
    expect(parseBSDate(' २०८२-०१-१२ ')).toEqual(expected);
    expect(parseBSDate('२०८२/१/१२')).toEqual(expected);
  });

  it('rejects malformed text and nonexistent dates', () => {
    for (const input of ['', '2082-1', '2082-01-12-1', '2082.01.12', '2082-01/12', '82-01-12', '2082-001-12']) {
      expect(codeOf(() => parseBSDate(input))).toBe('INVALID_DATE');
    }
    expect(codeOf(() => parseBSDate(20820112 as never))).toBe('INVALID_DATE');
    expect(codeOf(() => parseBSDate('2082-13-01'))).toBe('INVALID_DATE');
    expect(codeOf(() => parseBSDate('2082-12-31'))).toBe('INVALID_DATE');
    expect(codeOf(() => parseBSDate('2091-01-01'))).toBe('OUT_OF_RANGE');
  });

  it('accepts dates from extended calendar data', () => {
    const data = extendCalendarData([{ year: 2091, months: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30] }]);
    expect(parseBSDate('2091-01-01', data)).toEqual({ year: 2091, month: 1, day: 1 });
  });
});

describe('getTodayBS', () => {
  it("uses Nepal's civil date by default, including just after midnight", () => {
    // Midnight in Kathmandu (UTC+05:45) on 2025-04-25 is 18:15 UTC on 2025-04-24.
    expect(getTodayBS({ now: new Date('2025-04-24T18:15:00Z') })).toEqual({ year: 2082, month: 1, day: 12 });
    expect(getTodayBS({ now: new Date('2025-04-24T18:14:59Z') })).toEqual({ year: 2082, month: 1, day: 11 });
  });

  it('accepts another time zone', () => {
    expect(getTodayBS({ now: new Date('2025-04-24T18:15:00Z'), timeZone: 'UTC' })).toEqual({
      year: 2082,
      month: 1,
      day: 11,
    });
  });

  it('rejects invalid input', () => {
    expect(codeOf(() => getTodayBS({ timeZone: 'Mars/Olympus' }))).toBe('INVALID_OPTION');
    expect(codeOf(() => getTodayBS({ now: new Date(Number.NaN) }))).toBe('INVALID_DATE');
    expect(codeOf(() => getTodayBS({ now: new Date('2100-01-01T00:00:00Z') }))).toBe('OUT_OF_RANGE');
  });

  it('reads the clock when now is omitted', () => {
    expect(getTodayBS()).toEqual(getTodayBS({ now: new Date() }));
  });
});
