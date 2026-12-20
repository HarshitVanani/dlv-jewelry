import { expect, test, type Browser, type Page } from '@playwright/test';

/**
 * Settings, banners, reviews and enquiries: the owner changes them in the admin
 * panel and the shop shows them; visitors' enquiries land in the inbox; the demo
 * sees no real customer details. Runs in order because the steps share data.
 */
test.describe.configure({ mode: 'serial' });

const PASSWORD = process.env.ADMIN_PASSWORD ?? '';
const tag = Date.now().toString(36);

async function owner(browser: Browser): Promise<Page> {
  const ctx = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': '10.7.0.1' } });
  const page = await ctx.newPage();
  await page.goto('/admin/login');
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  return page;
}

test('store settings: the WhatsApp number is used across the site', async ({ browser }) => {
  const page = await owner(browser);
  await page.goto('/admin/settings');
  await page.getByLabel('WhatsApp number').fill('98765 43210');
  await expect(page.getByText('Saved as +919876543210')).toBeVisible();
  await page.getByLabel(/^Phone to call/).fill('+91 261 555 0101');
  await page.getByLabel(/^Opening hours/).fill('Mon–Sat, 11 am – 8 pm');
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.getByRole('status')).toContainText('Saved');
  await page.getByLabel(/^Email/).fill('not-an-email');
  await page.getByLabel(/^Email/).evaluate((el: HTMLInputElement) => { el.type = 'text'; }); // skip the browser's own check
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.locator('form [role=alert]')).toHaveText('Email address looks wrong.');

  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: 'Message us on WhatsApp' })).toHaveAttribute('href', /wa\.me\/919876543210/);
  await expect(footer).toContainText('Mon–Sat, 11 am – 8 pm');
  await expect(footer.getByRole('link', { name: '+91 261 555 0101' })).toHaveAttribute('href', 'tel:+912615550101');
  await page.context().close();
});

test('banners: a message bar and an offer card go live, then pause', async ({ browser }) => {
  const page = await owner(browser);
  await page.goto('/admin/banners');
  await page.getByRole('button', { name: /New banner or offer/ }).click();
  await page.getByLabel('Message').fill(`Free resizing ${tag}`);
  await page.getByLabel(/^Button text/).fill('Ask us');
  await page.getByLabel('Button link').fill('/#contact');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Banner added');
  await page.getByRole('button', { name: 'Done' }).click();

  await page.getByRole('button', { name: /New banner or offer/ }).click();
  await page.getByRole('radio', { name: /Offer card/ }).click();
  await page.getByLabel('Title').fill(`Festive offer ${tag}`);
  await page.getByLabel('Details').fill('20% off making charges on rings.');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Banner added');

  // a scheduled one must not show yet
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: /New banner or offer/ }).click();
  await page.getByLabel('Message').fill(`Not yet ${tag}`);
  await page.getByLabel(/^Starts/).fill('2099-01-01T10:00');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Banner added');
  await page.goto('/admin/banners');
  await expect(page.locator('li', { hasText: `Not yet ${tag}` })).toContainText('Scheduled');

  const shop = await page.context().newPage();
  await shop.goto('/');
  const bar = shop.getByRole('region', { name: 'Store announcement' });
  await expect(bar).toContainText(`Free resizing ${tag}`);
  await expect(bar.getByRole('link', { name: /Ask us/ })).toHaveAttribute('href', '/#contact');
  await expect(shop.getByRole('region', { name: 'Current offers' })).toContainText(`Festive offer ${tag}`);
  await expect(shop.getByText(`Not yet ${tag}`)).toHaveCount(0);

  // pause the bar: it disappears from the shop
  await page.locator('li', { hasText: `Free resizing ${tag}` }).getByRole('button', { name: 'Pause' }).click();
  await expect(page.locator('li', { hasText: `Free resizing ${tag}` })).toContainText('Paused');
  await shop.reload();
  await expect(shop.getByText(`Free resizing ${tag}`)).toHaveCount(0);

  // tidy up
  page.on('dialog', (d) => d.accept());
  for (const t of [`Free resizing ${tag}`, `Festive offer ${tag}`, `Not yet ${tag}`]) {
    await page.getByRole('button', { name: `Delete ${t}` }).click();
    await expect(page.getByRole('button', { name: `Delete ${t}` })).toHaveCount(0);
  }
  await page.context().close();
});

test('reviews: a real review replaces the placeholders', async ({ browser }) => {
  const page = await owner(browser);
  await page.goto('/');
  await expect(page.getByText(/Placeholder reviews to show the design/)).toBeVisible();

  await page.goto('/admin/reviews');
  await page.getByRole('button', { name: 'Add a review' }).click();
  await page.getByLabel('Customer name').fill(`Priya ${tag}`);
  await page.getByLabel(/^City/).fill('Surat');
  await page.getByRole('radio', { name: '4 stars' }).click();
  await page.getByLabel(/Review, in the customer/).fill('The ring looked exactly like the 3D view. Lovely service.');
  await page.getByRole('button', { name: 'Add review' }).click();
  await expect(page.locator('form [role=alert]')).toHaveCount(0);
  // the consent box is required: the browser blocks the form until it is ticked
  await page.getByLabel(/real review, copied as written/).check();
  await page.getByRole('button', { name: 'Add review' }).click();
  await expect(page.getByRole('status')).toContainText('Review added');

  await page.goto('/');
  const section = page.locator('#reviews');
  await expect(section).toContainText(`Priya ${tag}`);
  await expect(section).toContainText('4.0 · 1 Google review');
  await expect(page.getByText(/Placeholder reviews/)).toHaveCount(0);

  await page.goto('/admin/reviews');
  page.on('dialog', (d) => d.accept());
  await page.getByRole('button', { name: `Delete review by Priya ${tag}` }).click();
  await expect(page.getByText(`Priya ${tag}`)).toHaveCount(0);
  await page.context().close();
});

test('enquiries: visitors send them, the owner replies from the inbox', async ({ browser }) => {
  const visitor = await (await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': `10.6.${Math.floor(Math.random() * 250)}.1` } })).newPage();
  // callback request
  await visitor.goto('/#contact');
  const contact = visitor.locator('#contact');
  await contact.getByLabel('Your name').fill(`Asha ${tag}`);
  await contact.getByLabel('Phone / WhatsApp').fill('98250 12345');
  await contact.getByLabel(/How can we help/).fill('Looking for a 1 ct solitaire under 1 lakh.');
  await contact.getByRole('button', { name: 'Request a callback' }).click();
  await expect(contact.getByRole('status')).toContainText('Thank you');

  // ask about a piece
  await visitor.goto('/');
  const card = visitor.locator('#showcase article').first();
  await card.scrollIntoViewIfNeeded();
  await card.getByRole('button').first().dispatchEvent('click');
  const dialog = visitor.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Ask about this piece' }).click();
  await dialog.getByLabel('Your name').fill(`Ravi ${tag}`);
  await dialog.getByLabel('Phone / WhatsApp').fill('+91 99090 11111');
  await dialog.getByLabel(/Your question/).fill('Can this be made in 14KT?');
  await dialog.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(dialog.getByRole('status')).toContainText('Thank you');
  await visitor.context().close();

  const page = await owner(browser);
  await page.goto('/admin/enquiries');
  const asha = page.locator('li', { hasText: `Asha ${tag}` });
  const ravi = page.locator('li', { hasText: `Ravi ${tag}` });
  await expect(asha).toContainText('Callback request');
  await expect(asha).toContainText('Looking for a 1 ct solitaire');
  await expect(asha.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /wa\.me\/919825012345/);
  await expect(ravi).toContainText('Ask about a piece');
  await expect(ravi).toContainText('Can this be made in 14KT?');
  await expect(page.getByRole('navigation', { name: 'Admin sections' })).toContainText(/Enquiries\s*\d/);

  await asha.getByLabel('Status').selectOption('contacted');
  await asha.getByLabel('Note for yourself').fill('Called, sending options');
  await asha.getByRole('button', { name: 'Save' }).click();
  await expect(asha).toHaveCount(0); // moves out of "New"
  await page.goto('/admin/enquiries?status=contacted');
  await expect(page.locator('li', { hasText: `Asha ${tag}` }).getByLabel('Note for yourself')).toHaveValue('Called, sending options');

  const xl = await page.request.get('/api/admin/enquiries/export');
  expect(xl.status()).toBe(200);
  expect(xl.headers()['content-type']).toContain('spreadsheetml');
  await page.context().close();
});

test('enquiries are limited per visitor and bots are ignored', async ({ browser }) => {
  const ctx = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': `10.5.${Math.floor(Math.random() * 250)}.9` } });
  const page = await ctx.newPage();
  await page.goto('/#contact');
  const contact = page.locator('#contact');
  for (let i = 0; i < 6; i++) {
    if (i) await page.reload();
    await contact.getByLabel('Your name').fill(`Spam ${tag}`);
    await contact.getByLabel('Phone / WhatsApp').fill('9000000000');
    await contact.getByLabel(/How can we help/).fill(`Message ${i}`);
    await contact.getByRole('button', { name: 'Request a callback' }).click();
    if (i < 5) await expect(contact.getByRole('status')).toContainText('Thank you');
    else await expect(contact.locator('[role=alert]')).toContainText('several messages in the last hour');
  }
  await ctx.close();
});

test('the demo sees enquiries without any customer details', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByRole('button', { name: /read-only demo/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto('/admin/enquiries?status=all');
  await expect(page.getByText(/names, numbers and messages are hidden/)).toBeVisible();
  await expect(page.getByText(`Asha ${tag}`)).toHaveCount(0);
  await expect(page.getByText('98250 12345')).toHaveCount(0);
  await expect(page.getByText('Looking for a 1 ct solitaire')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveCount(0);
  expect((await page.request.get('/api/admin/enquiries/export')).status()).toBe(403);

  await page.goto('/admin/settings');
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.getByText('This is the read-only demo: nothing was changed.')).toBeVisible();
  await page.goto('/admin/reviews');
  await page.getByRole('button', { name: 'Add a review' }).click();
  await page.getByLabel('Customer name').fill('Test');
  await page.getByLabel(/Review, in the customer/).fill('Testing the demo lock.');
  await page.getByLabel(/real review, copied as written/).check();
  await page.getByRole('button', { name: 'Add review' }).click();
  await expect(page.getByText('This is the read-only demo: nothing was changed.')).toBeVisible();
});
