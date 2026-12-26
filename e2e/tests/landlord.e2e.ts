import { URLS } from '../env';
import { expect, mock, PASSWORD, signInLandlord, test } from './support';

// A 1 x 1 PNG, enough for the browser to read and resize.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const photo = (name: string) => ({ name, mimeType: 'image/png', buffer: PNG });

test('register and confirm the email', async ({ page }) => {
  await page.goto(`${URLS.landlord}/register`);
  await page.getByLabel('Full name').fill('Example Landlord');
  await page.getByLabel('Mobile number', { exact: true }).fill('082 123 4567');
  await page.getByLabel('Email address').fill('landlord@example.com');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('I accept the').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/verify-email/);
  await page.goto(`${URLS.landlord}/verify-email?token=${'g'.repeat(24)}`);
  await page.getByRole('button', { name: 'Confirm my email' }).click();
  await expect(page).toHaveURL(/\/login/);
});

test('sign in and submit a first room', async ({ page }) => {
  await signInLandlord(page);
  await page.goto(`${URLS.landlord}/listings/new`);
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await page.getByLabel('Area', { exact: true }).selectOption({ label: 'Example Area' });
  await page.getByLabel('Street address (private)').fill('1 Example Street');
  await next.click();
  await page.getByLabel('Monthly rent (R)').fill('1800');
  await next.click();
  await next.click();
  await page
    .getByLabel('Add photos')
    .setInputFiles([photo('a.png'), photo('b.png'), photo('c.png')]);
  await expect(page.getByText('3 of 3 minimum added.')).toBeVisible();
  await next.click();
  await page.getByRole('button', { name: 'Submit for review' }).click();
  await expect(page).toHaveURL(`${URLS.landlord}/listings`);
});

test('an ended session goes back to sign-in', async ({ page }) => {
  await signInLandlord(page);
  await mock.mode('expired');
  await page.goto(`${URLS.landlord}/listings`);
  await expect(page).toHaveURL(/\/login/);
});

test('a lost connection during upload can be retried', async ({ page }) => {
  await signInLandlord(page);
  await page.goto(`${URLS.landlord}/listings/new`);
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await page.getByLabel('Area', { exact: true }).selectOption({ label: 'Example Area' });
  await page.getByLabel('Street address (private)').fill('1 Example Street');
  await next.click();
  await page.getByLabel('Monthly rent (R)').fill('1800');
  await next.click();
  await next.click();
  let lost = true;
  await page.route(`${URLS.api}/api/me/listings/*/photos`, async (route) => {
    if (route.request().method() === 'POST' && lost) {
      lost = false;
      await route.abort('connectionreset');
    } else {
      await route.continue();
    }
  });
  await page.getByLabel('Add photos').setInputFiles([photo('a.png')]);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('button', { name: 'Remove photo 1' })).toBeVisible();
});
