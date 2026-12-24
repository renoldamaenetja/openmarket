import { test, expect } from '@playwright/test';

const publicRoutes = [
  '/', '/products', '/lastcall', '/unsold-stock', '/requests', '/supplier',
  '/privacy', '/terms', '/popia', '/cookies', '/paia', '/contact', '/policies', '/returns', '/supplier/termination',
];

test.describe('public visitor experience', () => {
  for (const route of publicRoutes) {
    test(`${route} loads without requiring sign-in`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator('body')).not.toBeEmpty();
      await expect(page.locator('footer a[href="/privacy"]')).toHaveCount(1);
      await expect(page.locator('footer a[href="/terms"]')).toHaveCount(1);
    });
  }

  test('legal pages are reachable from the public footer', async ({ page }) => {
    await page.goto('/');
    for (const href of ['/privacy', '/terms', '/popia', '/cookies', '/paia', '/contact', '/policies', '/returns', '/supplier/termination']) {
      await expect(page.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
  });

  test('skip link and page language are present', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-ZA');
    await expect(page.getByRole('link', { name: /skip to main content/i })).toHaveAttribute('href', '#main-content');
    await expect(page.locator('#main-content')).toBeAttached();
  });
});
