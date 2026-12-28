import { NextResponse } from "next/server";
import { calculateProductPricing } from "@/lib/pricing";
import { readJsonRecord, readNumber } from "@/lib/types";

// Demonstration endpoint only. Production must load the supplier base price
// from trusted database records and create the ledger server-side.
export async function POST(request: Request) {
  const body = await readJsonRecord(request);
  const amount = readNumber(body, "supplierPrice");
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) {
    return NextResponse.json({ error: "Enter a valid supplier price." }, { status: 400 });
  }
  const supplierBasePriceCents = Math.round(amount * 100);
  if (!Number.isSafeInteger(supplierBasePriceCents) || supplierBasePriceCents <= 0) {
    return NextResponse.json({ error: "Enter a supplier price of at least R0.01." }, { status: 400 });
  }
  const result = calculateProductPricing(supplierBasePriceCents);
  return NextResponse.json({
    supplierPrice: result.supplierBasePriceCents / 100,
    markupRate: 0.125,
    commissionRate: 0,
    customerProductPrice: result.customerProductPriceCents / 100,
    commissionAmount: result.commissionCents / 100,
    supplierPayoutBeforeOtherFees: result.supplierPayoutCents / 100,
    openMarketGrossEarningsBeforeCosts: result.openmarketGrossEarningsCents / 100,
    note: "12.5% product markup is added to the supplier base price. Supplier receives the full base price before any separately agreed adjustments.",
  });
}
