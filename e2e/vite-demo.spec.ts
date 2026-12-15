import { expect, test, type Page } from '@playwright/test';
import { urls } from './urls';
import { collectErrors } from './errors';

// 06:00 UTC is 11:45 in Kathmandu on 2025-04-14, which is BS 2082 Baisakh 1 (a Monday).
const NOW = new Date('2025-04-14T06:00:00Z');

async function open(page: Page) {
  await page.clock.setFixedTime(NOW);
  const errors = collectErrors(page);
  await page.goto(urls.vite);
  return errors;
}

const monthHeading = (page: Page) => page.locator('.month-navigation h3');
const selection = (page: Page) => page.locator('.selected-block h3');
const day = (page: Page, label: string) => page.getByRole('gridcell', { name: label, exact: true });

test('shows today and moves between months', async ({ page }) => {
  const errors = await open(page);
  await expect(monthHeading(page)).toHaveText('Baisakh 2082');
  await expect(selection(page)).toHaveText('2082 Baisakh 1');
  await expect(day(page, 'Monday, 2082 Baisakh 1')).toHaveAttribute('aria-current', 'date');

  await page.getByRole('button', { name: 'Next month' }).click();
  await expect(monthHeading(page)).toHaveText('Jestha 2082');
  await page.getByRole('button', { name: 'Previous month' }).click();
  await page.getByRole('button', { name: 'Previous month' }).click();
  await expect(monthHeading(page)).toHaveText('Chaitra 2081');
  await page.getByRole('button', { name: /Back to this month/ }).click();
  await expect(monthHeading(page)).toHaveText('Baisakh 2082');
  expect(errors).toEqual([]);
});

test('selects a date with the mouse and shows its AD date', async ({ page }) => {
  await open(page);
  await day(page, 'Friday, 2082 Baisakh 12').click();
  await expect(selection(page)).toHaveText('2082 Baisakh 12');
  await expect(page.locator('.selected-block p')).toHaveText('Friday, April 25, 2025');
  await expect(day(page, 'Friday, 2082 Baisakh 12')).toHaveAttribute('aria-selected', 'true');
});

test('moves focus and selects with the keyboard', async ({ page }) => {
  await open(page);
  await day(page, 'Monday, 2082 Baisakh 1').focus();
  await page.keyboard.press('ArrowRight');
  await expect(day(page, 'Tuesday, 2082 Baisakh 2')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(day(page, 'Tuesday, 2082 Baisakh 9')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(selection(page)).toHaveText('2082 Baisakh 9');

  await page.keyboard.press('PageDown');
  await expect(monthHeading(page)).toHaveText('Jestha 2082');
  await expect(day(page, 'Friday, 2082 Jestha 9')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(selection(page)).toHaveText('2082 Jestha 9');

  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Home');
  await expect(page.locator(':focus')).toHaveAttribute('aria-label', /^Sunday, /);
  // Only one day in the grid is in the tab order.
  await expect(page.locator('[role="grid"] [tabindex="0"]')).toHaveCount(1);
});

test('respects limits and disabled Saturdays', async ({ page }) => {
  await open(page);
  await page.getByRole('checkbox').check();
  await expect(page.getByRole('button', { name: 'Previous month' })).toBeDisabled();

  const saturday = day(page, 'Saturday, 2082 Baisakh 6');
  await expect(saturday).toHaveAttribute('aria-disabled', 'true');
  // Playwright waits for aria-disabled elements to become enabled, so force a real click.
  await saturday.click({ force: true });
  await expect(selection(page)).toHaveText('2082 Baisakh 1');
  await day(page, 'Friday, 2082 Baisakh 5').click();
  await expect(selection(page)).toHaveText('2082 Baisakh 5');

  await saturday.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(selection(page)).toHaveText('2082 Baisakh 5');
});

test('switches to Nepali with Devanagari digits', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'नेपाली' }).click();
  await expect(monthHeading(page)).toHaveText('वैशाख २०८२');
  await expect(selection(page)).toHaveText('२०८२ वैशाख १');
  await expect(page.getByRole('grid')).toHaveAttribute('lang', 'ne');
  await expect(day(page, 'सोमबार, २०८२ वैशाख १')).toHaveText('१');
  await page.getByRole('button', { name: 'अर्को महिना' }).click();
  await expect(monthHeading(page)).toHaveText('जेठ २०८२');
});

test('converts an AD date typed into the form', async ({ page }) => {
  await open(page);
  await page.locator('#ad-input').fill('2026-10-06');
  await page.getByRole('button', { name: 'Convert AD date to BS' }).click();
  await expect(selection(page)).toHaveText('2083 Ashwin 20');
  await expect(monthHeading(page)).toHaveText('Ashwin 2083');
});
