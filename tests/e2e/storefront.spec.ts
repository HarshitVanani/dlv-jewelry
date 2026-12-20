import { expect, test } from '@playwright/test';

test('home page shows the shop with prices', async ({ page }) => {
  const cspErrors: string[] = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text()) && !m.text().includes('/_vercel/')) cspErrors.push(m.text()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Brilliance');
  await page.locator('#showcase').scrollIntoViewIfNeeded();
  await expect(page.locator('#showcase article').first()).toBeVisible();
  await expect(page.locator('#showcase').getByText(/₹[\d,]+/).first()).toBeVisible();
  expect(cspErrors, cspErrors.join('\n')).toEqual([]);
});

test('a piece opens with its details and price breakdown', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#showcase article').first();
  await card.scrollIntoViewIfNeeded();
  await card.getByRole('button').first().dispatchEvent('click');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /how is this priced/i }).click();
  await expect(dialog.getByText(/% on the total/)).toBeVisible();
});

test('try-on page loads without security errors', async ({ page }) => {
  const cspErrors: string[] = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text()) && !m.text().includes('/_vercel/')) cspErrors.push(m.text()); });
  await page.goto('/try-on');
  await expect(page.getByRole('tab', { name: 'Earrings' })).toBeVisible();
  await page.getByRole('tab', { name: 'Earrings' }).click();
  expect(cspErrors, cspErrors.join('\n')).toEqual([]);
});

test('unknown pages show the 404 page', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.getByText('This page isn’t in the showcase')).toBeVisible();
});
