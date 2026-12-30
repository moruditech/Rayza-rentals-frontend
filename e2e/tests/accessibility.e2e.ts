import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { URLS } from '../env';
import { expect, signInAdmin, signInLandlord, test } from './support';

const PAGES = {
  tenant: [
    '/',
    '/rooms/example-room',
    '/saved',
    '/safety',
    '/about',
    '/terms',
    '/privacy',
    '/popia',
  ],
  signedOut: [
    '/login',
    '/register',
    '/forgot-password',
    '/contact-admin',
    '/terms',
    '/privacy',
    '/popia',
  ],
  landlord: ['/', '/listings', '/listings/new', '/verification', '/account'],
  admin: [
    '/',
    '/listings',
    '/verifications',
    '/reports',
    '/contact-requests',
    '/landlords',
    '/locations',
    '/blocklist',
    '/audit-log',
    '/system',
  ],
};

async function check(page: Page, base: string, paths: string[]) {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const path of paths) {
      await page.goto(base + path, { waitUntil: 'networkidle' });
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect
        .soft(
          violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
          `${path} (${scheme})`,
        )
        .toEqual([]);
    }
  }
}

test('tenant pages', async ({ page }) => check(page, URLS.tenant, PAGES.tenant));

test('landlord pages, signed out', async ({ page }) => check(page, URLS.landlord, PAGES.signedOut));

test('landlord pages, signed in', async ({ page }) => {
  await signInLandlord(page);
  await check(page, URLS.landlord, PAGES.landlord);
});

test('admin pages', async ({ page }) => {
  await check(page, URLS.admin, ['/login']);
  await signInAdmin(page);
  await check(page, URLS.admin, PAGES.admin);
});
