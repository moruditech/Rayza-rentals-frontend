import { URLS } from '../env';
import { expect, test } from './support';

test('search, open a room and get the number', async ({ page }) => {
  await page.goto(URLS.tenant);
  await page.locator('a[href="/rooms/example-room"]').first().click();
  await expect(page).toHaveURL(`${URLS.tenant}/rooms/example-room`);
  await expect(page.getByText('Do not pay before viewing').first()).toBeVisible();
  await page.getByRole('button', { name: /^call/i }).filter({ visible: true }).first().click();
  await expect(page.getByRole('dialog').getByText('082 000 0105')).toBeVisible();
});

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false });

  test('a room page is fully readable', async ({ page }) => {
    await page.goto(`${URLS.tenant}/rooms/example-room`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('R1 800').first()).toBeVisible();
    await expect(page.getByText('No smoking indoors')).toBeVisible();
    await expect(page.getByText('Do not pay before viewing').first()).toBeVisible();
  });
});

test('the search page stays inside its size budget', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Transfer sizes are reported by Chromium only.');
  const sizes: Promise<{ script: boolean; bytes: number }>[] = [];
  page.on('requestfinished', (request) => {
    sizes.push(
      request.sizes().then((size) => ({
        script: request.resourceType() === 'script',
        bytes: size.responseBodySize + size.responseHeadersSize,
      })),
    );
  });
  await page.goto(URLS.tenant, { waitUntil: 'networkidle' });
  const all = await Promise.all(sizes);
  const total = (list: typeof all) => list.reduce((sum, item) => sum + item.bytes, 0);
  expect(total(all), 'whole page').toBeLessThanOrEqual(500_000);
  expect(total(all.filter((item) => item.script)), 'JavaScript').toBeLessThanOrEqual(174_080);
});
