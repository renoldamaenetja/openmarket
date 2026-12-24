# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cookies.spec.ts >> visitor can reopen cookie settings
- Location: tests\e2e\cookies.spec.ts:17:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Tearing down "context" exceeded the test timeout of 30000ms.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /cookie settings/i })
    - locator resolved to <button type="button" class="cookie-reopen">Cookie settings</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('visitor can reject optional cookies and choice persists', async ({ page }) => {
  4  |   await page.goto('/');
  5  |   const banner = page.getByRole('region', { name: /cookie preferences/i });
  6  |   await expect(banner).toBeVisible();
  7  |   await page.getByRole('button', { name: /reject optional/i }).click();
  8  |   await expect(banner).toHaveCount(0);
  9  |   const stored = await page.evaluate(() => localStorage.getItem('openmarket-cookie-preferences-v1'));
  10 |   expect(stored).toBeTruthy();
  11 |   expect(JSON.parse(stored!).analytics).toBe(false);
  12 |   expect(JSON.parse(stored!).marketing).toBe(false);
  13 |   await page.reload();
  14 |   await expect(page.getByRole('button', { name: /cookie settings/i })).toBeVisible();
  15 | });
  16 | 
  17 | test('visitor can reopen cookie settings', async ({ page }) => {
  18 |   await page.goto('/');
  19 |   await page.getByRole('button', { name: /reject optional/i }).click();
> 20 |   await page.getByRole('button', { name: /cookie settings/i }).click();
     |                                                                ^ Error: locator.click: Test timeout of 30000ms exceeded.
  21 |   await expect(page.getByText(/analytics cookies/i)).toBeVisible();
  22 | });
  23 | 
```