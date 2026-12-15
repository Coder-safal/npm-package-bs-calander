import { describe, expect, it } from 'vitest';
import {
  adToBs,
  assertCalendarData,
  assertConstraints,
  bsToAd,
  BSCalendarError,
  DEFAULT_CALENDAR_DATA,
  extendCalendarData,
  formatBS,
  formatBSMonth,
  formatDigits,
  getBSMonthGrid,
  getWeekdays,
  isValidBSDate,
  type CalendarData,
} from '../src';

function expectCode(fn: () => unknown, code: string) {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(BSCalendarError);
    expect((error as BSCalendarError).code).toBe(code);
    return;
  }
  throw new Error(`Expected ${code} to be thrown.`);
}

const date = { year: 2081, month: 1, day: 1 };

describe('assertCalendarData', () => {
  it('accepts the bundled data, extended data and JSON copies of them', () => {
    expect(() => assertCalendarData(DEFAULT_CALENDAR_DATA)).not.toThrow();
    const extended = extendCalendarData([{ year: 2091, months: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30] }]);
    expect(() => assertCalendarData(extended)).not.toThrow();
    const copy = JSON.parse(JSON.stringify(extended)) as CalendarData;
    expect(() => assertCalendarData(copy)).not.toThrow();
    expect(adToBs('2025-04-25', copy)).toEqual(adToBs('2025-04-25'));
    expect(bsToAd({ year: 2091, month: 1, day: 1 }, copy)).toEqual(bsToAd({ year: 2091, month: 1, day: 1 }, extended));
  });

  it('rejects values that are not calendar data', () => {
    for (const value of [null, undefined, 42, 'data', [], {}])
      expectCode(() => assertCalendarData(value), 'INVALID_CALENDAR_DATA');
  });

  it('rejects hand-built data whose derived fields disagree with monthDays', () => {
    const copy = JSON.parse(JSON.stringify(DEFAULT_CALENDAR_DATA)) as Record<string, unknown>;
    const offsets = copy.monthOffsets as number[];
    offsets[5] = offsets[5]! + 1;
    expectCode(() => assertCalendarData(copy), 'INVALID_CALENDAR_DATA');

    const wrongMax = { ...DEFAULT_CALENDAR_DATA, maxBSYear: 2095 };
    expectCode(() => assertCalendarData(wrongMax), 'INVALID_CALENDAR_DATA');

    const badMonth = JSON.parse(JSON.stringify(DEFAULT_CALENDAR_DATA)) as { monthDays: number[][] };
    badMonth.monthDays[0]![0] = 33;
    expectCode(() => assertCalendarData(badMonth), 'INVALID_CALENDAR_DATA');

    const badEpoch = { ...DEFAULT_CALENDAR_DATA, epochMs: DEFAULT_CALENDAR_DATA.epochMs + 1 };
    expectCode(() => assertCalendarData(badEpoch), 'INVALID_CALENDAR_DATA');
  });

  it('is checked by every function that accepts calendarData', () => {
    const bad = { ...DEFAULT_CALENDAR_DATA, supportedDays: 1 } as CalendarData;
    expectCode(() => adToBs('2025-04-25', bad), 'INVALID_CALENDAR_DATA');
    expectCode(() => bsToAd(date, bad), 'INVALID_CALENDAR_DATA');
    expectCode(() => isValidBSDate(date, bad), 'INVALID_CALENDAR_DATA');
    expectCode(() => formatBS(date, { calendarData: bad }), 'INVALID_CALENDAR_DATA');
    expectCode(() => getBSMonthGrid({ year: 2081, month: 1 }, { calendarData: bad }), 'INVALID_CALENDAR_DATA');
    expectCode(() => extendCalendarData([], bad), 'INVALID_CALENDAR_DATA');
  });
});

describe('option validation', () => {
  it('rejects unknown locales, digit systems and styles with INVALID_OPTION', () => {
    expectCode(() => formatBS(date, { locale: 'fr' as never }), 'INVALID_OPTION');
    expectCode(() => formatBS(date, { digits: 'arabic' as never }), 'INVALID_OPTION');
    expectCode(() => formatBS(date, { style: 'medium' as never }), 'INVALID_OPTION');
    expectCode(() => formatBSMonth({ year: 2081, month: 1 }, 'xx' as never), 'INVALID_OPTION');
    expectCode(() => formatDigits(12, 'roman' as never), 'INVALID_OPTION');
    expectCode(() => getWeekdays('de' as never), 'INVALID_OPTION');
  });

  it('rejects week starts outside 0–6 with INVALID_CONSTRAINT', () => {
    for (const weekStartsOn of [-1, 7, 1.5, Number.NaN]) {
      expectCode(() => getWeekdays('en', weekStartsOn as never), 'INVALID_CONSTRAINT');
      expectCode(
        () => getBSMonthGrid({ year: 2081, month: 1 }, { weekStartsOn: weekStartsOn as never }),
        'INVALID_CONSTRAINT',
      );
    }
  });
});

describe('assertConstraints', () => {
  it('accepts valid disabled dates as an array or a function', () => {
    expect(() => assertConstraints({ disabledDates: [date] })).not.toThrow();
    expect(() => assertConstraints({ disabledDates: () => false })).not.toThrow();
  });

  it('rejects invalid disabled dates', () => {
    expectCode(() => assertConstraints({ disabledDates: [{ year: 2081, month: 13, day: 1 }] }), 'INVALID_DATE');
    expectCode(() => assertConstraints({ disabledDates: [{ year: 2200, month: 1, day: 1 }] }), 'OUT_OF_RANGE');
    expectCode(() => assertConstraints({ disabledDates: 'today' as never }), 'INVALID_CONSTRAINT');
  });

  it('rejects contradictory limits', () => {
    expectCode(() => assertConstraints({ min: { year: 2082, month: 1, day: 1 }, max: date }), 'INVALID_CONSTRAINT');
  });
});
