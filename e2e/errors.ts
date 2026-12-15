import type { Page } from '@playwright/test';

/** Collect console errors and uncaught page errors, which is where hydration mismatches show. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));
  return errors;
}
