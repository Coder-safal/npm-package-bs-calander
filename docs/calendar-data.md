# Calendar data and conversion policy

## Supported range

The bundled table covers the 91 BS years **2000–2090** (AD 1943-04-14 to 2034-04-13).
It is derived from
[subeshb1/Nepali-Date](https://github.com/subeshb1/Nepali-Date/blob/fa1aad703a77435b52e5330a69fd33cfbc4e8ee9/src/date-config.ts),
pinned to commit `fa1aad703a77435b52e5330a69fd33cfbc4e8ee9`.
The MIT license and source checksum are in `THIRD_PARTY_NOTICES.md`.
The arrays copy every published month length; nothing is extrapolated by formula.
This is a third-party dataset, not an officially certified calendar.

`MIN_BS_DATE`, `MAX_BS_DATE`, `MIN_AD_DATE`, and `MAX_AD_DATE` expose the bundled
inclusive endpoints. Dates outside the selected dataset throw `BSCalendarError`
with code `OUT_OF_RANGE`.

## Data quality by year range

| BS years | Status | Evidence |
| --- | --- | --- |
| 2000–2083 | Cross-checked | Month lengths agree with seven other public datasets (see below); dated fixtures from independent publications pass |
| 2084–2086 | Projection, corrected | Matches Hamro Patro's projection and the upstream correction; no official calendar yet |
| 2087–2090 | Projection, disputed | Public sources disagree on month lengths; treat dates in these years as provisional |

`PROJECTED_FROM_BS_YEAR` (2084) and `isProjectedBSYear(year)` expose this boundary
so applications can warn users about provisional dates. Official BS calendars are
published about a year ahead by Nepal's calendar committee; projected years may
change when they are published, and a later package version will then update them.

### Cross-check performed on 2026-12-15

The bundled table was compared year by year with the month-length tables shipped in
these npm packages (read as data, not executed):
`nepali-datetime` 2.0.0, `bikram-sambat` 1.8.1, `ad-bs-converter` 0.6.0,
`@sbmdkl/nepali-date-converter` 2.0.5, `nepali-date` 0.1.4,
`nepali-date-library` 1.1.16 and `nepali-calendar-js` 1.0.4.

- **2000–2080:** every dataset agrees with the bundled table.
- **2081–2083:** every dataset agrees except `nepali-calendar-js`, whose values for
  these years conflict with the dated fixtures below and with Hamro Patro.
- **2084–2086:** the earlier pinned table (commit `2183c30`) disagreed with Hamro
  Patro and five of the seven datasets. The upstream fix in commit `fa1aad7`
  ("month days for 2084-2086", 2026-10-26) adopts Hamro Patro's values, and this
  package now uses it. The three years together have the same number of days as
  before, so dates from 2087 onward did not move.
- **2087–2090:** most datasets agree with the bundled table, `nepali-datetime` and `nepali-date-library` disagree, and Hamro
  Patro's projection appears to differ by a day in some months. These years are left
  unchanged and documented as provisional.

### Changes from v0.1.0

v0.1.0 bundled 2084–2086 from commit `2183c30`. Those rows changed as follows
(Baisakh → Chaitra):

| Year | v0.1.0 | Now |
| --- | --- | --- |
| 2084 | 31 32 31 32 31 30 30 30 29 29 30 31 | 31 31 32 31 31 30 30 30 29 30 30 30 |
| 2085 | 30 32 31 32 31 30 30 30 29 30 29 31 | 31 32 31 32 30 31 30 30 29 30 30 30 |
| 2086 | 31 31 32 31 31 31 30 29 30 29 30 30 | 30 32 31 32 31 30 30 30 29 30 30 30 |

Conversions for dates from 2084 Jestha through 2086 Chaitra can differ by a day or
two from v0.1.0. Dates before 2084 and from 2087 onward are unchanged.

## User-supplied extensions

`extendCalendarData(years, base?)` adds consecutive complete years before or after
the bundled table (or an earlier extension). It returns an immutable
`CalendarData`; it never mutates module state. Converters accept this dataset as
their final optional argument. The hook, grid, constraints and `formatBS` accept
it as `calendarData` in their options. See the README for usage.

Each row is `{ year, months }` with exactly twelve integer lengths from 29–32,
ordered Baisakh to Chaitra, totaling 365 or 366 days. Years must be integers from
1–9999 and their derived AD dates must fit four-digit AD years. Gaps, duplicates,
and replacements are rejected atomically with `INVALID_CALENDAR_DATA`.
Supporting 2120 requires all rows from 2091 through 2120, not just 2120.

Prepending years moves the dataset's starting AD date backward by the supplied
day counts, preserving the existing 2000-01-01 BS reference. Appending years
continues from the previous last day. Dataset-specific bounds live on the
returned object's `minBSDate`, `maxBSDate`, `minADDate`, and `maxADDate` fields;
exported bound constants continue to describe the bundled table.

The extension function checks structure and continuity, not historical accuracy.
Users must source and independently verify their own additions. Extension tests
use explicitly synthetic rows to test mechanics; these rows are not shipped as
verified calendar years.

## Independent references

The epoch **2000-01-01 BS = 1943-04-14 AD** is documented in the
[DHS Program's Guide to DHS Statistics, calendar systems section](https://dhsprogram.com/pubs/pdf/DHSG1/Guide_to_DHS_Statistics_DHS-8.pdf).

Samples from the
[Embassy of Nepal, Abu Dhabi's published 2082 holidays](https://ae.nepalembassy.gov.np/pages/holidays-16/)
(tested in `tests/core.test.ts`):

| BS date | AD date | Reference |
| --- | --- | --- |
| 2082-01-01 | 2025-04-14 | New Year |
| 2082-01-18 | 2025-05-01 | Labour Day |
| 2082-02-15 | 2025-05-29 | Republic Day |
| 2082-06-03 | 2025-09-19 | Constitution Day |
| 2082-06-16 | 2025-10-02 | Dashain |
| 2082-07-10 | 2025-10-27 | Chhath |
| 2082-10-16 | 2026-01-30 | Martyrs' Day |
| 2082-11-07 | 2026-02-19 | Democracy Day |

The source's Buddha Jayanti row and UAE National Day row have inconsistent
BS/AD text; they are excluded from the test fixtures. New Year 2082 is also
documented by [Nepal's National Assembly](https://hr.parliament.gov.np/index.php/en/news/1746254194).

More fixtures (tested in `tests/fixtures.test.ts`):

| BS date | AD date | Source |
| --- | --- | --- |
| 2007-11-07 | 1951-02-18 | Democracy Day is Falgun 7; the 1951 proclamation date is from [Onlinekhabar](https://english.onlinekhabar.com/facts-nepal-democracy-day.html) |
| 2065-02-15 | 2008-05-28 | Republic Day is Jestha 15, the first Constituent Assembly meeting on 28 May 2008 ([Wikipedia](https://en.wikipedia.org/wiki/Republic_Day_(Nepal))) |
| 2072-01-12 | 2015-04-25 | Gorkha earthquake: Baisakh 12, 2072 ([Ekantipur](https://ekantipur.com/photo_feature/2025/04/25/en/72-earthquake-commemoration-day-celebrated-photos-06-07.html)), 25 April 2015 |
| 2082-01-12 | 2025-04-25 | Ekantipur article dateline and URL date (same article) |
| 2083-06-20 | 2026-10-06 | [Ekantipur article](https://ekantipur.com/news/2026/10/06/en/the-best-time-for-dashain-tika-is-1026-am-on-kartik-4th-18-56.html) dateline and URL date |
| 2083 month starts and ends | 2026-04-14 … 2027-04-13 | [Hamro Patro 2083](https://www.hamropatro.com/en/calendar/2083/1?d=2083-1-1) month pages |
| 2084-01-01 … 2087-01-01 | 2027-04-14 … 2030-04-14 | Hamro Patro month pages for 2084–2087 (projections) |

Hamro Patro pages were read on 2026-12-15. Its 2087–2090 pages appear to differ from
the bundled table by a day in some months; that could not be confirmed reliably and
is one reason those years are marked as disputed projections.

## What verification establishes

Tests cover every supported date in both conversion directions, consecutive-day
continuity, dataset boundaries, invalid inputs, and the independent samples above.
Round trips prove the implementation is internally consistent; they do not certify
every month in the upstream table. Extending the table or correcting it should
include an independent published reference and regression fixtures.

## Date and timezone contract

BS dates are date-only objects with **1-based** months. AD input accepts exact
`YYYY-MM-DD` strings or `Date` instances interpreted using **UTC** year/month/day.
Output is a new `Date` at UTC midnight. Times are discarded. No local timezone,
daylight saving, or historical Kathmandu UTC offset affects the arithmetic.

For a Kathmandu civil date, produce the date-only string in `Asia/Kathmandu`
before calling `adToBs`. Avoid `new Date(year, month, day)` with local fields if
you intend to pass that same local calendar day; use a date-only string instead.

The hook never reads the clock. Pass `today` and/or `initialMonth` explicitly,
with identical values on server and client. Its deterministic default is the
first supported date (or `min`, if supplied).
