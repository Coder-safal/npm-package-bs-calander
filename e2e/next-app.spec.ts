import { expect, test } from '@playwright/test';
import { urls } from './urls';
import { collectErrors } from './errors';

test('hydrates the server-rendered calendar without errors and stays interactive', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.request.get(urls.next);
  const serverHtml = await response.text();
  // The server already rendered the Nepali calendar into the HTML.
  expect(serverHtml).toContain('२०८२ वैशाख १');
  expect(serverHtml).toContain('वैशाख २०८२');

  await page.goto(urls.next);
  await expect(page.getByText('Server formatted: २०८२ वैशाख १')).toBeVisible();
  const heading = page.locator('.calendar h2');
  await expect(heading).toHaveText('वैशाख २०८२');

  // Interaction only works once React has hydrated the client component.
  await page.getByRole('button', { name: 'अर्को महिना' }).click();
  await expect(heading).toHaveText('जेठ २०८२');
  const fifth = page.getByRole('gridcell', { name: /, २०८२ जेठ ५$/ });
  await fifth.click();
  await expect(page.locator('.calendar > p')).toHaveText('२०८२ जेठ ५');
  // Safari does not focus buttons on click, so focus the day before using the keyboard.
  await fifth.focus();

  await page.keyboard.press('ArrowRight');
  await expect(page.locator(':focus')).toHaveAttribute('aria-label', /, २०८२ जेठ ६$/);
  await page.keyboard.press('Enter');
  await expect(page.locator('.calendar > p')).toHaveText('२०८२ जेठ ६');

  expect(errors).toEqual([]);
});

test('does not move focus into the calendar on load', async ({ page }) => {
  await page.goto(urls.next);
  await expect(page.locator('.calendar h2')).toHaveText('वैशाख २०८२');
  await expect(page.locator('body')).toBeFocused();
});
