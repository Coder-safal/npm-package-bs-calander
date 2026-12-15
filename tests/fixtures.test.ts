import { describe, expect, it } from 'vitest';
import {
  adToBs,
  BS_MONTH_DAYS,
  bsToAd,
  daysInBSMonth,
  isProjectedBSYear,
  PROJECTED_FROM_BS_YEAR,
} from '../src/core/index';

// Independently published BS/AD pairs. Each source is listed in docs/calendar-data.md.
// None of these values were derived from this package's own conversion code.
const fixtures: readonly (readonly [string, { year: number; month: number; day: number }, string])[] = [
  ['1943-04-14', { year: 2000, month: 1, day: 1 }, 'DHS calendar guide epoch'],
  ['1951-02-18', { year: 2007, month: 11, day: 7 }, 'Democracy Day (Falgun 7)'],
  ['2008-05-28', { year: 2065, month: 2, day: 15 }, 'Republic Day (Jestha 15)'],
  ['2015-04-25', { year: 2072, month: 1, day: 12 }, 'Gorkha earthquake (Baisakh 12, 2072)'],
  ['2025-04-25', { year: 2082, month: 1, day: 12 }, 'Ekantipur dateline'],
  ['2026-04-14', { year: 2083, month: 1, day: 1 }, 'Hamro Patro 2083 Baisakh'],
  ['2026-05-14', { year: 2083, month: 1, day: 31 }, 'Hamro Patro 2083 Baisakh'],
  ['2026-07-16', { year: 2083, month: 3, day: 32 }, 'Hamro Patro 2083 Asar'],
  ['2026-07-17', { year: 2083, month: 4, day: 1 }, 'Hamro Patro 2083 Shrawan'],
  ['2026-08-16', { year: 2083, month: 4, day: 31 }, 'Hamro Patro 2083 Shrawan'],
  ['2026-10-06', { year: 2083, month: 6, day: 20 }, 'Ekantipur dateline'],
  ['2027-03-15', { year: 2083, month: 12, day: 1 }, 'Hamro Patro 2083 Chaitra'],
  ['2027-04-13', { year: 2083, month: 12, day: 30 }, 'Hamro Patro 2083 Chaitra'],
];

// Projected years: these follow Hamro Patro's published projection, not an official calendar.
const projectedFixtures: readonly (readonly [string, { year: number; month: number; day: number }])[] = [
  ['2027-04-14', { year: 2084, month: 1, day: 1 }],
  ['2027-05-15', { year: 2084, month: 2, day: 1 }],
  ['2027-06-14', { year: 2084, month: 2, day: 31 }],
  ['2028-03-14', { year: 2084, month: 12, day: 1 }],
  ['2028-04-12', { year: 2084, month: 12, day: 30 }],
  ['2028-04-13', { year: 2085, month: 1, day: 1 }],
  ['2028-08-17', { year: 2085, month: 5, day: 1 }],
  ['2028-09-15', { year: 2085, month: 5, day: 30 }],
  ['2029-04-14', { year: 2086, month: 1, day: 1 }],
  ['2029-05-13', { year: 2086, month: 1, day: 30 }],
  ['2030-03-15', { year: 2086, month: 12, day: 1 }],
  ['2030-04-13', { year: 2086, month: 12, day: 30 }],
  ['2030-04-14', { year: 2087, month: 1, day: 1 }],
];

describe('independent conversion fixtures', () => {
  it.each(fixtures)('%s matches %o (%s)', (ad, bs) => {
    expect(adToBs(ad)).toEqual(bs);
    expect(bsToAd(bs).toISOString().slice(0, 10)).toBe(ad);
  });

  it.each(projectedFixtures)('projected %s matches %o', (ad, bs) => {
    expect(isProjectedBSYear(bs.year)).toBe(true);
    expect(adToBs(ad)).toEqual(bs);
    expect(bsToAd(bs).toISOString().slice(0, 10)).toBe(ad);
  });

  it('keeps the corrected 2084–2086 month lengths and their combined length', () => {
    expect(BS_MONTH_DAYS[84]).toEqual([31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30]);
    expect(BS_MONTH_DAYS[85]).toEqual([31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30]);
    expect(BS_MONTH_DAYS[86]).toEqual([30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30]);
    expect(daysInBSMonth(2084, 2)).toBe(31);
    expect(() => bsToAd({ year: 2084, month: 2, day: 32 })).toThrow();
  });

  it('marks only bundled years from 2084 as projections', () => {
    expect(PROJECTED_FROM_BS_YEAR).toBe(2084);
    expect(isProjectedBSYear(2083)).toBe(false);
    expect(isProjectedBSYear(2084)).toBe(true);
    expect(isProjectedBSYear(2090)).toBe(true);
    expect(isProjectedBSYear(2091)).toBe(false);
    expect(isProjectedBSYear(2084.5)).toBe(false);
  });
});
