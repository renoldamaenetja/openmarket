import { test, expect } from "@playwright/test";

test("pricing API calculates exact OPENMARKET rules and rejects invalid inputs", async ({ request }) => {
  const valid = await request.post("/api/pricing", {
    data: { supplierPrice: 200 },
  });
  expect(valid.status()).toBe(200);
  const body = await valid.json();
  expect(body.customerProductPrice).toBe(225);
  expect(body.commissionAmount).toBe(0);
  expect(body.markupRate).toBe(0.125);
  expect(body.supplierPayoutBeforeOtherFees).toBe(200);
  expect(body.openMarketGrossEarningsBeforeCosts).toBe(25);

  const subCent = await request.post("/api/pricing", {
    data: { supplierPrice: 0.001 },
  });
  expect(subCent.status()).toBe(400);

  const invalid = await request.post("/api/pricing", {
    data: { supplierPrice: -50 },
  });
  expect(invalid.status()).toBe(400);
});

test("delivery quote API validates input and returns safe fallback", async ({ request }) => {
  const bad = await request.post("/api/delivery/quote", {
    data: { town: "" },
  });
  expect(bad.status()).toBe(400);

  const valid = await request.post("/api/delivery/quote", {
    data: { town: "Tzaneen", province: "Limpopo" },
  });
  expect(valid.status()).toBe(200);
  const body = await valid.json();
  expect(typeof body.available).toBe("boolean");
});

test("protected supplier and admin APIs reject anonymous requests", async ({ request }) => {
  const unsold = await request.post("/api/supplier/unsold-stock", {
    data: { title: "Clearance", originalPrice: 200, clearancePrice: 120, quantity: 3 },
  });
  expect(unsold.status()).toBe(401);

  const offer = await request.post("/api/supplier/offers", {
    data: { requestId: "00000000-0000-0000-0000-000000000001", price: 100, message: "Available" },
  });
  expect(offer.status()).toBe(401);

  const productPatch = await request.patch("/api/supplier/products/00000000-0000-0000-0000-000000000001", {
    data: { stock: 10 },
  });
  expect(productPatch.status()).toBe(401);

  const adminProduct = await request.patch("/api/admin/products/00000000-0000-0000-0000-000000000001", {
    data: { status: "active" },
  });
  expect(adminProduct.status()).toBe(401);

  const adminCreate = await request.post("/api/admin/products", {
    data: { title: "Unauthorized", category: "Perfumes", basePrice: 100, stock: 1 },
  });
  expect(adminCreate.status()).toBe(401);

  const adminUpload = await request.post("/api/admin/upload");
  expect(adminUpload.status()).toBe(401);

  const notifications = await request.get("/api/notifications");
  expect(notifications.status()).toBe(401);
});

test("catalogue search, department filter, add-to-cart and cart management work end to end", async ({
  page,
}) => {
  await page.goto("/products");
  await page.getByLabel(/search products/i).fill("Rose");
  await expect(page.getByText(/everlasting rose bouquet/i)).toBeVisible();

  await page.getByRole("button", { name: /add everlasting rose bouquet to cart/i }).click();
  await expect(page.getByTestId("cart-badge")).toHaveText("1");

  await page.goto("/cart");
  await expect(page.getByText(/everlasting rose bouquet/i)).toBeVisible();

  await page.getByRole("button", { name: /increase quantity of everlasting rose bouquet/i }).click();
  await expect(page.getByTestId("cart-badge")).toHaveText("2");

  await page.getByRole("button", { name: /remove everlasting rose bouquet from cart/i }).click();
  await expect(page.getByText(/your cart is empty/i)).toBeVisible();
});

test("mobile navigation drawer opens and key pages do not overflow at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const route of ["/", "/products", "/cart", "/checkout", "/supplier", "/requests"]) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(2);
  }

  await page.goto("/");
  await page.getByRole("button", { name: /open navigation menu/i }).click();
  const drawer = page.getByRole("navigation", { name: /mobile navigation/i });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("link", { name: /lastcall/i })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
});

test("supplier pricing calculator displays transparent R200 example", async ({ page }) => {
  await page.goto("/supplier");
  await expect(page.getByText(/r\s?217[,.]00/i).first()).toBeVisible();
  await expect(page.getByText(/r\s?25[,.]00/i).first()).toBeVisible();
  await expect(page.getByText(/r\s?175[,.]00/i).first()).toBeVisible();
});
