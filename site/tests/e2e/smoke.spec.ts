import { expect, test } from '@playwright/test';

const pages = ['/', '/how-it-works/', '/tracks/', '/pricing/', '/blog/', '/about/', '/contact/', '/pilot/'];

for (const path of pages) {
  test(`${path} renders with one h1, a title and the disclaimer`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/Trainord/);
    await expect(page.locator('footer')).toContainText('Trainord is not a law firm or insurer');
    await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveCount(1);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'no horizontal scroll').toBeLessThanOrEqual(0);
  });
}

test('desktop nav links come from site.config', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'desktop only');
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' }).first();
  for (const label of ['How it works', 'Tracks', 'Pricing', 'Resources', 'About']) {
    await expect(nav.getByRole('link', { name: label })).toBeVisible();
  }
});

test('phone menu opens, closes with Escape and returns focus', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone only');
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Menu' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#site-menu').getByRole('link', { name: 'Pricing' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
  await expect(page.locator('[data-cta="sticky_bar"]')).toBeInViewport();
});

test('404 page is noindex', async ({ page }) => {
  const res = await page.goto('/does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('blog post has TOC, reading time, OG image and BlogPosting JSON-LD', async ({ page, request }) => {
  await page.goto('/blog/writing-an-ai-use-policy/');
  await expect(page.getByRole('navigation', { name: 'On this page' })).toBeVisible();
  await expect(page.getByText(/min read/).first()).toBeVisible();
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(og).toContain('/og/writing-an-ai-use-policy.png');
  const img = await request.get('/og/writing-an-ai-use-policy.png');
  expect(img.headers()['content-type']).toBe('image/png');
  const ld = (await page.locator('script[type="application/ld+json"]').textContent()) ?? '';
  expect(ld).toContain('"BlogPosting"');
  expect(ld).toContain('"BreadcrumbList"');
  expect(ld).toContain('"Organization"');
});

test('drafts are excluded from production output', async ({ request }) => {
  expect((await request.get('/blog/draft-example/')).status()).toBe(404);
  expect(await (await request.get('/rss.xml')).text()).not.toContain('draft-example');
  expect(await (await request.get('/sitemap-0.xml')).text()).not.toContain('draft-example');
});

test.describe('forms without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('pilot form posts and redirects to thanks', async ({ page }) => {
    await page.goto('/pilot/');
    await page.getByLabel('Your name').fill('No JS Tester');
    await page.getByLabel('Work email').fill('nojs@example.com');
    await page.getByLabel('Business name').fill('No JS Co');
    await page.getByLabel('Number of staff').selectOption({ index: 1 });
    await page.getByLabel('Your role').fill('Manager');
    await page.getByLabel('Country').selectOption('Canada');
    await page.getByRole('button', { name: 'Join the pilot' }).click();
    await expect(page).toHaveURL(/\/pilot\/thanks\/$/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('contact form shows plain-word errors, then succeeds', async ({ page }) => {
    await page.goto('/contact/');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: 'Please check the form' })).toBeVisible();
    await page.goto('/contact/');
    await page.getByLabel('Your name').fill('No JS Tester');
    await page.getByLabel('Email', { exact: true }).fill('nojs@example.com');
    await page.getByLabel('Message').fill('Hello, a question about the pilot.');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page).toHaveURL(/\/contact\/thanks\/$/);
  });
});

test('contact form with JavaScript validates on blur and shows inline success', async ({ page }) => {
  await page.goto('/contact/');
  await page.getByLabel('Email', { exact: true }).fill('bad');
  await page.getByLabel('Message').focus();
  await expect(page.getByText('Enter a full email, like name@business.com')).toBeVisible();
  await page.getByLabel('Your name').fill('JS Tester');
  await page.getByLabel('Email', { exact: true }).fill('js@example.com');
  await page.getByLabel('Message').fill('Hello, a question about the pilot.');
  // The Turnstile test site key passes automatically; wait for its token.
  await page.waitForFunction(
    () => !!document.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]')?.value,
    null,
    { timeout: 20_000 },
  );
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('heading', { name: 'Thanks, message sent' })).toBeVisible();
});
