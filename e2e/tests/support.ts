import { expect, test as base, type Page } from '@playwright/test';
import { URLS } from '../env';

export const PASSWORD = 'Rooms#2026';

export const mock = {
  reset: () => fetch(`${URLS.api}/__mock/reset`, { method: 'POST' }),
  mode: (mode: 'ok' | 'down' | 'slow' | 'bad' | 'expired') =>
    fetch(`${URLS.api}/__mock/mode/${mode}`, { method: 'POST' }),
};

/** Every journey starts with fresh data and fails on an uncaught error or a blocked resource. */
export const test = base.extend<{ clean: void }>({
  clean: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        if (message.text().includes('Content Security Policy')) problems.push(message.text());
      });
      await mock.reset();
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

export async function signInLandlord(page: Page) {
  await page.goto(`${URLS.landlord}/login`);
  await page.getByLabel('Mobile number or email').fill('landlord@example.com');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(`${URLS.landlord}/`);
}

export async function signInAdmin(page: Page) {
  await page.goto(`${URLS.admin}/login`);
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.getByLabel('6-digit code from your email').fill('123456');
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page).toHaveURL(`${URLS.admin}/`);
}

export { expect };
