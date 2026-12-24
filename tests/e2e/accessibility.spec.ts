import { test, expect } from '@playwright/test';

test('homepage has a main landmark and visible keyboard focus target', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main, #main-content').first()).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /skip to main content/i })).toBeFocused();
});

test('mobile viewport has no obvious horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 2);
});
