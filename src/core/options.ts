import { BSCalendarError, type Digits, type Locale, type Weekday } from './types';

function invalidOption(message: string): never {
  throw new BSCalendarError('INVALID_OPTION', message);
}

export function assertLocale(locale: unknown): asserts locale is Locale {
  if (locale !== 'en' && locale !== 'ne') invalidOption(`locale must be 'en' or 'ne'.`);
}

export function assertDigits(digits: unknown): asserts digits is Digits {
  if (digits !== 'latin' && digits !== 'devanagari') invalidOption(`digits must be 'latin' or 'devanagari'.`);
}

/** Week starts are validated as calendar constraints, matching `getBSMonthGrid` since 0.1.0. */
export function assertWeekday(weekday: unknown, name = 'weekStartsOn'): asserts weekday is Weekday {
  if (typeof weekday !== 'number' || !Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
    throw new BSCalendarError('INVALID_CONSTRAINT', `${name} must be 0–6 (Sunday–Saturday).`);
  }
}
