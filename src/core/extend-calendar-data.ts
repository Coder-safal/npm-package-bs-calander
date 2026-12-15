import { BS_MONTH_DAYS, MIN_BS_YEAR } from './calendar-data';
import { BSCalendarError, type BSDate } from './types';

const DAY_MS = 86_400_000;

/** One complete year, with month lengths ordered from Baisakh through Chaitra. */
export interface CalendarYearData {
  readonly year: number;
  readonly months: readonly number[];
}

/** Immutable, serializable dataset shared by converters, validators, and React. */
export interface CalendarData {
  readonly minBSYear: number;
  readonly maxBSYear: number;
  readonly monthDays: readonly (readonly number[])[];
  readonly minBSDate: BSDate;
  readonly maxBSDate: BSDate;
  readonly minADDate: string;
  readonly maxADDate: string;
  readonly supportedDays: number;
  /** @internal UTC timestamp for the first supported day. */
  readonly epochMs: number;
  /** @internal Cumulative month offsets, including the exclusive end offset. */
  readonly monthOffsets: readonly number[];
}

function invalidData(message: string): never {
  throw new BSCalendarError('INVALID_CALENDAR_DATA', message);
}

// Datasets already checked (or built here). Checking is skipped for these, so treat
// datasets as immutable: never edit one after passing it to this library.
const checkedData = new WeakSet<object>();

/** Copy and check one year's month lengths; throws INVALID_CALENDAR_DATA. */
function checkYearMonths(year: number, input: unknown): number[] {
  if (!Array.isArray(input) || input.length !== 12)
    invalidData(`BS year ${year} must contain exactly 12 month lengths.`);
  // Copy first: reject sparse arrays and keep later caller mutations isolated.
  const months = Array.from<unknown>(input);
  if (
    !months.every(
      (days): days is number => typeof days === 'number' && Number.isInteger(days) && days >= 29 && days <= 32,
    )
  ) {
    invalidData(`BS year ${year} month lengths must be integers from 29 to 32.`);
  }
  const total = months.reduce((sum, days) => sum + days, 0);
  if (total !== 365 && total !== 366) invalidData(`BS year ${year} must total 365 or 366 days.`);
  return months;
}

function buildCalendarData(
  minBSYear: number,
  monthDays: readonly (readonly number[])[],
  epochMs: number,
): CalendarData {
  const monthOffsets = [0];
  for (const months of monthDays) {
    for (const days of months) monthOffsets.push(monthOffsets[monthOffsets.length - 1]! + days);
  }
  const supportedDays = monthOffsets[monthOffsets.length - 1]!;
  const maxBSYear = minBSYear + monthDays.length - 1;
  const firstAD = new Date(epochMs).toISOString();
  const lastAD = new Date(epochMs + (supportedDays - 1) * DAY_MS).toISOString();
  if (!/^\d{4}-/.test(firstAD) || !/^\d{4}-/.test(lastAD)) {
    invalidData('Extended dates must stay within AD years 0000–9999.');
  }
  const data: CalendarData = Object.freeze({
    minBSYear,
    maxBSYear,
    monthDays: Object.freeze(monthDays.map(months => (Object.isFrozen(months) ? months : Object.freeze([...months])))),
    minBSDate: Object.freeze({ year: minBSYear, month: 1, day: 1 }),
    maxBSDate: Object.freeze({ year: maxBSYear, month: 12, day: monthDays[monthDays.length - 1]![11]! }),
    minADDate: firstAD.slice(0, 10),
    maxADDate: lastAD.slice(0, 10),
    supportedDays,
    epochMs,
    monthOffsets: Object.freeze(monthOffsets),
  });
  checkedData.add(data);
  return data;
}

/**
 * Throw `INVALID_CALENDAR_DATA` unless `data` is a complete, self-consistent dataset,
 * such as one returned by `extendCalendarData` or a JSON copy of one. Every function that
 * accepts `calendarData` calls this; results are cached per object.
 * Structural checks cannot certify that month lengths match official calendars.
 */
export function assertCalendarData(data: unknown): asserts data is CalendarData {
  if (typeof data !== 'object' || data === null) invalidData('Calendar data must be an object.');
  if (checkedData.has(data)) return;
  const candidate = data as Partial<Record<keyof CalendarData, unknown>>;
  const { minBSYear, monthDays, epochMs } = candidate;
  if (typeof minBSYear !== 'number' || !Number.isInteger(minBSYear) || minBSYear < 1 || minBSYear > 9999) {
    invalidData('minBSYear must be an integer between 1 and 9999.');
  }
  if (!Array.isArray(monthDays) || monthDays.length === 0 || minBSYear + monthDays.length - 1 > 9999) {
    invalidData('monthDays must list at least one year, ending no later than BS 9999.');
  }
  if (typeof epochMs !== 'number' || !Number.isInteger(epochMs) || epochMs % DAY_MS !== 0) {
    invalidData('epochMs must be a UTC midnight timestamp.');
  }
  const rows = monthDays.map((months: unknown, index) => checkYearMonths(minBSYear + index, months));
  const expected = buildCalendarData(minBSYear, rows, epochMs);
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  for (const key of Object.keys(expected) as (keyof CalendarData)[]) {
    if (!same(candidate[key], expected[key])) invalidData(`Calendar data field ${key} is inconsistent with monthDays.`);
  }
  checkedData.add(data);
}

/** Bundled BS 2000–2090 data. Extensions never mutate this dataset. */
export const DEFAULT_CALENDAR_DATA: CalendarData = buildCalendarData(MIN_BS_YEAR, BS_MONTH_DAYS, Date.UTC(1943, 3, 14));

/**
 * Return a new dataset with complete consecutive years prepended and/or appended.
 * Reject gaps, duplicates, existing years, and invalid month lengths atomically.
 * Structural validation cannot certify that the supplied calendar facts are correct.
 */
export function extendCalendarData(
  years: readonly CalendarYearData[],
  base: CalendarData = DEFAULT_CALENDAR_DATA,
): CalendarData {
  assertCalendarData(base);
  if (!Array.isArray(years)) invalidData('Expected an array of complete calendar years.');
  if (years.length === 0) return base;
  const rows = new Map(base.monthDays.map((months, index) => [base.minBSYear + index, months]));
  for (const entry of years) {
    if (!entry || !Number.isInteger(entry.year) || entry.year < 1 || entry.year > 9999) {
      invalidData('BS years must be integers between 1 and 9999.');
    }
    if (rows.has(entry.year)) invalidData(`BS year ${entry.year} already exists; extensions cannot replace years.`);
    const months = checkYearMonths(entry.year, entry.months);
    rows.set(entry.year, Object.freeze(months));
  }
  const sorted = [...rows.keys()].sort((a, b) => a - b);
  for (let index = 1; index < sorted.length; index++) {
    if (sorted[index] !== sorted[index - 1]! + 1) {
      invalidData(`Missing BS year ${sorted[index - 1]! + 1}; extensions must be consecutive with the existing range.`);
    }
  }
  let precedingDays = 0;
  for (const year of sorted) {
    if (year >= base.minBSYear) break;
    precedingDays += rows.get(year)!.reduce((sum, days) => sum + days, 0);
  }
  // Preserve the original anchor when extending into the past.
  return buildCalendarData(
    sorted[0]!,
    sorted.map(year => rows.get(year)!),
    base.epochMs - precedingDays * DAY_MS,
  );
}
