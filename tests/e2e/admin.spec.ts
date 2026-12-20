import { expect, test } from '@playwright/test';

const PASSWORD = process.env.ADMIN_PASSWORD ?? '';

test('wrong passwords are limited to 5 per IP', async ({ browser }) => {
  // a made-up address for this test only, so other tests are not locked out
  const ctx = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': `10.9.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` } });
  const page = await ctx.newPage();
  await page.goto('/admin/login');
  for (let i = 0; i < 5; i++) {
    await page.locator('#password').fill(`wrong-${i}`);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.locator('form [role=alert]')).toHaveText('Wrong password.');
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  }
  await page.locator('#password').fill(PASSWORD); // even the right one waits now
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('form [role=alert]')).toContainText('Too many wrong passwords');
  await ctx.close();
});

test('the owner can sign in, see products and sign out', async ({ browser }) => {
  const ctx = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': '10.8.0.1' } });
  const page = await ctx.newPage();
  await page.goto('/admin/login');
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto('/admin/products');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('pieces');
  await expect(page.locator('main li').first()).toBeVisible();
  const backup = await page.request.get('/api/admin/export');
  expect(backup.status()).toBe(200);
  expect(backup.headers()['content-type']).toContain('spreadsheetml');
  await page.getByRole('button', { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await ctx.close();
});

test('the read-only demo can look but not change anything', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByRole('button', { name: /read-only demo/i }).click();
  await expect(page.getByText(/Read-only demo: look around freely/)).toBeVisible();
  // try to change the gold rate
  await page.goto('/admin/rates');
  await page.getByRole('button', { name: /save/i }).first().click();
  await expect(page.getByText('This is the read-only demo: nothing was changed.')).toBeVisible();
  // and the file APIs refuse
  expect((await page.request.post('/api/admin/upload', { multipart: { productId: 'X' } })).status()).toBe(403);
  expect((await page.request.get('/api/admin/export')).status()).toBe(403);
});
