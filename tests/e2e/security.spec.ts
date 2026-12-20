import { expect, test } from '@playwright/test';

test('security headers are sent on every page', async ({ request }) => {
  for (const path of ['/', '/try-on', '/admin/login']) {
    const h = (await request.get(path)).headers();
    expect(h['content-security-policy'], path).toContain("frame-ancestors 'none'");
    expect(h['x-frame-options'], path).toBe('DENY');
    expect(h['x-content-type-options'], path).toBe('nosniff');
    expect(h['permissions-policy'], path).toContain('camera=(self)');
    expect(h['x-powered-by'], path).toBeUndefined();
  }
});

test('admin pages need a login', async ({ page }) => {
  await page.goto('/admin/products');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('admin APIs refuse strangers', async ({ request }) => {
  expect((await request.post('/api/admin/upload', { multipart: { productId: 'X' } })).status()).toBe(401);
  expect((await request.get('/api/admin/export')).status()).toBe(401);
  expect((await request.get('/api/admin/template')).status()).toBe(401);
});

test('robots.txt keeps search engines out of the admin', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text();
  expect(txt).toContain('Disallow: /admin');
  expect(txt).toContain('Sitemap:');
  expect((await request.get('/sitemap.xml')).status()).toBe(200);
});

test('a forged login cookie is rejected', async ({ page, context, baseURL }) => {
  const host = new URL(baseURL!).hostname;
  await context.addCookies([{ name: 'dlv_admin', value: `v2.${Date.now() + 864e5}.owner.forged-signature`, domain: host, path: '/' }]);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('developer tools are not reachable in production', async ({ request }) => {
  expect((await request.get('/dev/renders')).status()).toBe(404);
});

test('only the try-on page allows eval (needed by the face tracker)', async ({ request }) => {
  expect((await request.get('/')).headers()['content-security-policy']).not.toContain("'unsafe-eval'");
  expect((await request.get('/admin/login')).headers()['content-security-policy']).not.toContain("'unsafe-eval'");
  expect((await request.get('/try-on')).headers()['content-security-policy']).toContain("'unsafe-eval'");
});
