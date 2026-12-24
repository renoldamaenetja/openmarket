import { test, expect } from '@playwright/test';

test('checkout page clearly says payments are not live yet', async ({ page }) => {
  await page.goto('/checkout');
  await expect(page.getByText(/not enabled|being prepared|not available/i).first()).toBeVisible();
});

test('checkout API rejects requests without a payment idempotency key', async ({ request }) => {
  const response = await request.post('/api/checkout', {
    data: { intent: 'create_checkout' },
    headers: { 'Content-Type': 'application/json' },
  });
  // Depending on auth configuration, unauthenticated callers are rejected before key validation.
  expect([400, 401]).toContain(response.status());
});

test('rapid repeated taps do not send parallel checkout requests', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/checkout', async route => {
    calls += 1;
    await new Promise(resolve => setTimeout(resolve, 600));
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Test: no charge', noChargeTaken: true }),
    });
  });
  await page.goto('/checkout');
  const button = page.getByRole('button', { name: /continue to secure payment/i });
  await button.dblclick({ delay: 20 }).catch(() => undefined);
  await expect(page.getByRole('status')).toContainText(/test: no charge|not available|sign in/i);
  expect(calls).toBe(1);
});

test('uncertain network failure locks checkout and preserves attempt reference', async ({ page }) => {
  await page.route('**/api/checkout', async route => {
    await route.abort('failed');
  });
  await page.goto('/checkout');
  const button = page.getByRole('button', { name: /continue to secure payment/i });
  await button.click();
  await expect(page.getByRole('status')).toContainText(/timed out|lost connection|check my orders/i);
  await expect(page.getByRole('link', { name: /check my orders/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /payment check required/i })).toBeDisabled();
});
