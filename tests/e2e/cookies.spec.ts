import { test, expect } from '@playwright/test';

test('visitor can reject optional cookies and choice persists', async ({ page }) => {
  await page.goto('/');
  const banner = page.getByRole('region', { name: /cookie preferences/i });
  await expect(banner).toBeVisible();
  await page.getByRole('button', { name: /reject optional/i }).click();
  await expect(banner).toHaveCount(0);
  const stored = await page.evaluate(() => localStorage.getItem('openmarket-cookie-preferences-v1'));
  expect(stored).toBeTruthy();
  expect(JSON.parse(stored!).analytics).toBe(false);
  expect(JSON.parse(stored!).marketing).toBe(false);
  await page.reload();
  await expect(page.getByRole('button', { name: /cookie settings/i })).toBeVisible();
});

test('visitor can reopen cookie settings', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /reject optional/i }).click();
  await page.getByRole('button', { name: /cookie settings/i }).click();
  await expect(page.getByText(/analytics cookies/i)).toBeVisible();
});
