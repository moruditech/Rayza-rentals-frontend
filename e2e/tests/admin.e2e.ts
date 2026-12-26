import { URLS } from '../env';
import { expect, mock, signInAdmin, test } from './support';

test('approve a listing and find it in the audit log', async ({ page }) => {
  await signInAdmin(page);
  await page.goto(`${URLS.admin}/listings`);
  await page.getByRole('button', { name: 'Approve' }).click();
  await expect(page.getByText('Nothing waiting for review.')).toBeVisible();
  await page.goto(`${URLS.admin}/audit-log`);
  await expect(page.getByText('Listing approved')).toBeVisible();
});

for (const mode of ['down', 'bad'] as const) {
  test(`a ${mode === 'down' ? 'failing API' : 'wrong reply'} shows a safe message`, async ({
    page,
  }) => {
    await signInAdmin(page);
    await mock.mode(mode);
    await page.goto(`${URLS.admin}/reports`);
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(page.getByText('Mock error')).toHaveCount(0);
  });
}

test('a slow API does not break the page', async ({ page }) => {
  await signInAdmin(page);
  await mock.mode('slow');
  await page.goto(`${URLS.admin}/blocklist`);
  await expect(page.getByText('Values are stored as hashes only.')).toBeVisible({
    timeout: 20_000,
  });
});
