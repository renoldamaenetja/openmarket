/** OPENMARKET pricing rules. All calculations use integer cents on trusted code. */
export const OPENMARKET_MARKUP_BPS = 850;
export const OPENMARKET_COMMISSION_BPS = 1250;
export const OPENMARKET_ONBOARDING_FEE_CENTS = 25_000;
export const OPENMARKET_SETTLEMENT_DAYS = 30;

export interface PricingBreakdown {
  supplierBasePriceCents: number;
  markupCents: number;
  commissionCents: number;
  customerProductPriceCents: number;
  supplierPayoutCents: number;
  openmarketGrossEarningsCents: number;
}

function roundBps(amountCents: number, basisPoints: number): number {
  return Math.round((amountCents * basisPoints) / 10_000);
}

export function calculateProductPricing(supplierBasePriceCents: number): PricingBreakdown {
  if (!Number.isSafeInteger(supplierBasePriceCents) || supplierBasePriceCents <= 0) {
    throw new Error("Supplier base price must be a positive integer number of cents.");
  }
  const markupCents = roundBps(supplierBasePriceCents, OPENMARKET_MARKUP_BPS);
  const commissionCents = roundBps(supplierBasePriceCents, OPENMARKET_COMMISSION_BPS);
  const customerProductPriceCents = supplierBasePriceCents + markupCents;
  const supplierPayoutCents = supplierBasePriceCents - commissionCents;
  return {
    supplierBasePriceCents,
    markupCents,
    commissionCents,
    customerProductPriceCents,
    supplierPayoutCents,
    openmarketGrossEarningsCents: markupCents + commissionCents,
  };
}

export function calculateCustomerUnitPriceCents(supplierBasePriceCents: number): number {
  return calculateProductPricing(supplierBasePriceCents).customerProductPriceCents;
}

export function calculateCartTotals(
  items: ReadonlyArray<{ unitPriceCents: number; quantity: number }>,
  deliveryFeeCents = 0
): { itemCount: number; subtotalCents: number; deliveryFeeCents: number; totalCents: number } {
  const safeDelivery = Number.isSafeInteger(deliveryFeeCents) && deliveryFeeCents >= 0 ? deliveryFeeCents : 0;
  let itemCount = 0;
  let subtotalCents = 0;
  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    itemCount += qty;
    subtotalCents += item.unitPriceCents * qty;
  }
  return {
    itemCount,
    subtotalCents,
    deliveryFeeCents: safeDelivery,
    totalCents: subtotalCents + safeDelivery,
  };
}

export function formatZar(cents: number): string {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(cents / 100);
}
