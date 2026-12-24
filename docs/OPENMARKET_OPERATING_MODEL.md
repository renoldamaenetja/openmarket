# OPENMARKET operating model — version 1.0

## Positioning
OPENMARKET is a multi-supplier South African online marketplace. The launch is local-first, beginning with physical shops in Limpopo, and expansion is planned as operational capacity grows. Supplier participation and commercial terms require a separate written agreement.

## Supplier onboarding
- Once-off onboarding fee: R250.
- The fee covers initial setup and all products agreed during onboarding.
- No monthly membership fee is planned.
- The application is reviewed first. The supplier receives and accepts the separate supplier agreement; the R250 onboarding fee is paid before the agreed product-upload work begins.
- The application form does not collect payment. A verified payment provider and receipt workflow must be implemented before accepting the fee online.

## Product pricing and commission
- Supplier base price is agreed with the supplier.
- OPENMARKET retail markup: 8.5% of supplier base price.
- OPENMARKET sales commission: 12.5% of supplier base price on qualifying completed sales.
- Example: R200 supplier base price; R17 markup; R217 product price; R25 commission; R175 supplier payout; R42 OPENMARKET gross earnings before fees, delivery costs, refunds, tax and operating expenses.
- Both markup and commission must be disclosed and accepted in the separate supplier agreement. The supplier must know the retail pricing arrangement and payout formula.
- All production calculations must use integer cents on trusted server-side code.

## Delivery
- Delivery is charged separately to the customer.
- Delivery availability and fee are checked by area and displayed before payment.
- No nationwide coverage or tariff is promised until a delivery area/provider and fee have been verified and configured.
- Delivery receipts, provider costs, failed delivery, damage and delivery refunds must be tracked separately from product revenue.
- The delivery-provider model is not yet finalised. The code supports configurable delivery zones, not a live courier booking integration.

## Customer returns and refunds
- Customers contact OPENMARKET through its official WhatsApp channel and provide an order reference and issue details.
- OPENMARKET verifies the order and coordinates collection or another suitable return method.
- Product inspection and evidence are recorded where appropriate.
- Collection/inspection must not delay or remove a customer's statutory rights under South African consumer law.
- No refund is issued merely on an unverified message; genuine legal remedies must still be honoured.

## Supplier settlement
- Target settlement cycle: 30 days, according to the agreed supplier settlement schedule.
- Supplier statements must itemise orders, base prices, commission, payouts, authorised adjustments and refunds.
- The final due-date convention and treatment of late-month orders must be written into supplier agreements.
- Supplier funds are not OPENMARKET revenue. Reconcile customer funds, provider fees, delivery costs, refunds and supplier liabilities separately.

## Supplier termination
- Email is the official termination channel; telephone is secondary assistance.
- Verify sender authority, acknowledge receipt, reconcile orders/refunds/payouts, arrange listing removal and send written completion confirmation.
- Do not require a phone call as the only way to terminate.

## Operational status
The website additions in this package are a development implementation. Payment collection, onboarding fee collection, supplier payouts, live order creation, courier booking, and live WhatsApp/email sending remain disabled until their providers and server workflows are configured and tested. The delivery quote API reads active `delivery_zones` rows; no unverified zones or fees are seeded.
