import { addBSMonths, adToBs, bsToDayOffset } from './convert';
import { DEFAULT_CALENDAR_DATA, type CalendarData } from './extend-calendar-data';
import { toLatinDigits } from './format';
import { assertBSDate, createBSDate, daysInBSMonth } from './validate';
import { BSCalendarError, type BSDate, type ValidBSDate } from './types';

/** Add whole years. Day 31/32 clamps to the target month's last day, like `addBSMonths`. */
export function addBSYears(
  date: BSDate,
  years: number,
  calendarData: CalendarData = DEFAULT_CALENDAR_DATA,
): ValidBSDate {
  if (!Number.isInteger(years)) throw new BSCalendarError('INVALID_DATE', 'Year count must be an integer.');
  return addBSMonths(date, years * 12, calendarData);
}

/** Whole days from `right` to `left`: positive when `left` is later. */
export function differenceInBSDays(
  left: BSDate,
  right: BSDate,
  calendarData: CalendarData = DEFAULT_CALENDAR_DATA,
): number {
  return bsToDayOffset(left, calendarData) - bsToDayOffset(right, calendarData);
}

/** First day of the date's BS month. */
export function startOfBSMonth(date: BSDate, calendarData: CalendarData = DEFAULT_CALENDAR_DATA): ValidBSDate {
  assertBSDate(date, calendarData);
  return createBSDate(date.year, date.month, 1, calendarData);
}

/** Last day of the date's BS month. */
export function endOfBSMonth(date: BSDate, calendarData: CalendarData = DEFAULT_CALENDAR_DATA): ValidBSDate {
  assertBSDate(date, calendarData);
  return createBSDate(date.year, date.month, daysInBSMonth(date.year, date.month, calendarData), calendarData);
}

/**
 * Parse a BS date written `YYYY-MM-DD` or `YYYY/MM/DD`, in Latin or Devanagari digits.
 * Month and day may have one or two digits. Throws `INVALID_DATE` or `OUT_OF_RANGE`.
 */
export function parseBSDate(input: string, calendarData: CalendarData = DEFAULT_CALENDAR_DATA): ValidBSDate {
  if (typeof input !== 'string') throw new BSCalendarError('INVALID_DATE', 'Expected a BS date string.');
  const match = /^(\d{4})([-/])(\d{1,2})\2(\d{1,2})$/.exec(toLatinDigits(input.trim()));
  if (!match) throw new BSCalendarError('INVALID_DATE', 'BS dates must use YYYY-MM-DD or YYYY/MM/DD.');
  return createBSDate(Number(match[1]), Number(match[3]), Number(match[4]), calendarData);
}

export interface TodayBSOptions {
  /** IANA time zone whose civil date is "today". Defaults to `Asia/Kathmandu`. */
  timeZone?: string;
  /** The instant to read. Defaults to the current time. */
  now?: Date;
  calendarData?: CalendarData;
}

/**
 * Today's BS date in a time zone (Nepal by default). This reads the clock unless `now`
 * is given, so in server-rendered apps call it once on the server and pass the result down.
 */
export function getTodayBS(options: TodayBSOptions = {}): ValidBSDate {
  const { timeZone = 'Asia/Kathmandu', now = new Date(), calendarData = DEFAULT_CALENDAR_DATA } = options;
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
    throw new BSCalendarError('INVALID_DATE', 'now must be a valid Date.');
  }
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      calendar: 'gregory',
      numberingSystem: 'latn',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      era: 'short',
    }).formatToParts(now);
  } catch {
    throw new BSCalendarError('INVALID_OPTION', `Unknown time zone: ${String(timeZone)}.`);
  }
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value ?? '';
  const year = get('year');
  if (!/^\d+$/.test(year) || get('era') !== 'AD') {
    throw new BSCalendarError('OUT_OF_RANGE', 'Date is outside the supported calendar range.');
  }
  return adToBs(`${year.padStart(4, '0')}-${get('month')}-${get('day')}`, calendarData);
}
