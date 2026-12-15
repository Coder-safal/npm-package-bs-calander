# Changelog

All notable changes to this package are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Fixed

- Calendar data for BS 2084–2086 now uses the corrected upstream month lengths,
  which match Hamro Patro's projection. Conversions for dates from 2084 Jestha
  through 2086 Chaitra can differ by a day or two from 0.1.0. Other years are unchanged.
- The root, `/core` and `/react` entry points now share one copy of the library code,
  so `instanceof BSCalendarError` and the bundled dataset object are the same across
  entry points.
- The CommonJS React entry now starts with a real `"use client"` directive, and the
  ESM React entry no longer repeats it.

- Functions that accept `calendarData` now reject malformed or inconsistent datasets
  with `INVALID_CALENDAR_DATA` instead of returning wrong dates. JSON copies of
  valid datasets are still accepted.
- Invalid `disabledDates` entries now throw in `getBSMonthGrid`, `assertConstraints`
  and `useBSCalendar`, not only in the hook.

### Added

- `INVALID_OPTION` error code for unknown `locale`, `digits` and `style` values, which
  previously failed with an untyped error or produced wrong output.
- `parseBSDate` for `YYYY-MM-DD` and `YYYY/MM/DD` text in Latin or Devanagari digits.
- `getTodayBS`, which returns today's BS date in `Asia/Kathmandu` or another time zone.
- `addBSYears`, `differenceInBSDays`, `startOfBSMonth` and `endOfBSMonth`.
- `assertCalendarData`, `assertLocale`, `assertDigits` and `assertWeekday` validators.
- `PROJECTED_FROM_BS_YEAR` and `isProjectedBSYear(year)` to flag bundled years whose
  month lengths are projections.
- Independent conversion fixtures for 1951–2030 and a documented cross-check of the
  bundled table against seven other public datasets.
- React tests for Strict Mode, controlled state under Strict Mode, and calendar data
  that arrives as a new but equal object on every render (as after server serialization).
- Playwright browser tests in Chromium, Firefox and WebKit for the Vite demo and the
  Next.js example: navigation, mouse and keyboard selection, limits and disabled
  dates, Nepali output, AD conversion, and hydration without console errors.
- ESLint, Prettier, a GitHub Actions workflow, and `npm run verify:package`, which
  installs the packed tarball in a separate project and checks ESM, CommonJS and
  TypeScript consumers.

## [0.1.0] - 2026-10-28

- Initial release: BS ⇄ AD conversion for BS 2000–2090, English and
  Nepali locales, Devanagari digits, validation, arithmetic, month grids, custom
  calendar data, and the headless `useBSCalendar` React hook.
