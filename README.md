# OPENMARKET — Developer Handover

This is a **starter project** for a custom Next.js storefront intended to connect to Shopify (headless commerce) and a separate marketplace database.

It is not a live store. Demo products, images, pricing examples and disabled actions are placeholders. No real payments, supplier payouts, customer accounts, supplier notifications or delivery bookings are enabled.

## Business rules to preserve

- Suppliers: R250 once-off onboarding fee for all products agreed during onboarding; no monthly membership fee is planned.
- Supplier enters a base price.
- Customer product price = supplier base price × 1.085.
- Commission = supplier base price × 0.125 on qualifying completed orders.
- Supplier payout before other costs = supplier base price − commission.
- For R200 base price: customer product price R217.00; commission R25.00; supplier payout R175.00; OPENMARKET gross earnings R42.00.
- Both deductions must be clearly disclosed and accepted in a written supplier agreement.
- Provider fees, delivery, refunds, taxes and other costs are not included in this example.
- Never fake scarcity, stock counts, previous prices, discounts or countdowns.
- Only approved non-food durable products. Skincare/cosmetics need authenticity, sealed packaging, ingredient and expiry checks.

## Requirements

- Node.js 20 LTS recommended
- npm
- Shopify store (create later, after confirming payment and marketplace architecture)
- Supabase project (for supplier, marketplace and booking data)

## Run locally

1. Extract the ZIP.
2. Open a terminal in the project folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Copy the Supabase values from `.env.example` into `.env.local`. The publishable key is safe to use in the browser when Row Level Security is enabled. Keep all payment-provider secrets server-side.
6. Run `npm install` (this installs the Supabase SSR helper added to this project).
7. Run `npm run dev`.
8. Open `http://localhost:3000`.

The demo storefront should load without Shopify credentials.

## Project structure

- `app/` — Next.js pages and API route
- `components/` — reusable product UI
- `lib/demo-data.ts` — demo categories/products and pricing formulas
- `lib/shopify.ts` — server-side Storefront API helper
- `supabase/schema.sql` — starter marketplace database schema
- `.env.example` — environment variable template

## Next implementation milestones

### 1. Visual polish
- Replace demonstration image URLs with licensed supplier/product photos.
- Add OPENMARKET logo, favicon and brand assets.
- Add responsive mobile navigation, loading states, empty states and accessibility checks.
- Ensure every photo accurately represents the product being sold.

### 2. Shopify connection
- Create Shopify store and configure Headless sales channel.
- Generate Storefront API access token with only required permissions.
- Implement product/collection queries and Shopify cart creation.
- Use Shopify-hosted checkout where compatible.
- Verify supported checkout/payment-provider configuration for South Africa.
- Keep all tokens server-side.

### 3. Marketplace system
- Configure Supabase Auth and supplier onboarding.
- Add strict Row Level Security (RLS) policies before exposing any data.
- Build supplier product submission and admin approval.
- Sync approved supplier products into Shopify.
- Store supplier ownership mapping for every Shopify product/variant.
- Split mixed-supplier carts into supplier fulfilment sub-orders.

### 4. Pricing and settlement
- Calculate all money in integer cents on trusted server-side code.
- Treat supplier base price, 8.5% markup, 12.5% commission, payment fees, delivery, refunds and supplier payout as separate ledger entries.
- Confirm the exact commercial arrangement with suppliers in writing.
- Confirm with Omnea whether it supports the chosen Shopify/headless checkout flow, independent seller onboarding, payment splitting, settlement timing and refunds.
- Do not launch live payments until the provider confirms compatibility in writing.
- Do not claim R63 is net profit: it is gross earnings before provider fees, operating costs, refunds and tax.

### 5. Order fulfilment
- Receive verified Shopify payment/order webhooks.
- Verify webhook signatures server-side and make webhook processing idempotent.
- Notify only the relevant supplier with the necessary order and delivery details.
- Supplier accepts/rejects, prepares, dispatches and enters tracking.
- Customer sees order status and tracking.
- Handle partial fulfilments, cancellations and refunds.

### 6. Other marketplace features
- LASTCALL service appointment slots and booking/cancellation rules.
- UNSOLD STOCK supplier clearance listings.
- Customer product requests and supplier offers.
- Verified purchase/booking reviews and moderation.
- Admin tools, audit log, support and reporting.

## Important security and legal notes

- Never collect card PINs, online banking passwords or full card details in OPENMARKET forms.
- Use a payment provider's approved checkout/payment components.
- Never trust prices, commission values, stock or payment status submitted by the browser.
- Verify payment webhooks using provider documentation.
- Never expose Supabase service-role key or payment secrets in `NEXT_PUBLIC_*` variables.
- Add RLS policies before connecting real customers/suppliers.
- Protect customer delivery addresses and share them only with the supplier fulfilling that order.
- Have South African legal counsel review POPIA, Consumer Protection Act, supplier terms, customer terms, refunds, privacy and marketplace disclosures.
- Confirm age/identity and business onboarding requirements with Shopify, Supabase and payment providers; use a parent/guardian where required.

## Known demo limitations

- Product cards and category pages use sample data.
- Cart and checkout are placeholders.
- Supplier page is explanatory, not a working registration form.
- Customer requests page is a visual placeholder and does not save data.
- No live Shopify store or Omnea account is connected.
- No real supplier payout or delivery integration exists.


## Supabase integration added

- `lib/supabase/client.ts` creates the browser client with the publishable key.
- `lib/supabase/server.ts` creates a cookie-aware server client for Server Components and Route Handlers.
- `lib/supabase/middleware.ts` refreshes and validates Auth claims; root `middleware.ts` runs it.
- `/login` supports email/password sign-in and sign-up; `/auth/callback` handles email confirmation; `/account` is protected by server-validated claims.
- Homepage and catalogue read approved, in-stock product rows from `public.products`. If no approved listings exist yet, the existing demo cards remain visible and are clearly labelled as samples.

### Supabase Auth dashboard settings

In Supabase Dashboard → Authentication → URL Configuration, set Site URL to `http://localhost:3000` for local development and add `http://localhost:3000/auth/callback` to Redirect URLs. Add your eventual production domain and its `/auth/callback` URL before launch. Configure email confirmation and SMTP before inviting real customers.

### Important remaining work

This connects the Next.js app to Supabase Auth and the public product catalogue only. It does not yet connect checkout, supplier onboarding, order creation, customer address storage, admin approvals, Shopify, Omnea or payouts. The browser must never insert trusted order/payment/ledger rows directly. Keep service-role/secret keys out of `.env.example`, frontend bundles and source control.

The generated project key in `.env.example` is a **publishable** key, not a secret. It is expected to be visible in the browser. RLS is still essential.

## Accessibility and payment safety work added (22 December 2026)

- Keyboard skip link, semantic main-content target, visible focus indicators and keyboard-operable controls.
- User controls for larger text and high contrast; preferences are stored locally in the browser.
- Respects `prefers-reduced-motion`, uses larger touch targets on mobile, and adds lazy loading/async decoding to product images.
- Customer request form submits through Supabase Auth and the existing customer-owned RLS policy. It only asks for province/town, not a street address.
- Supplier application submits through Supabase Auth and remains pending for review; it does not self-approve suppliers.
- LASTCALL and UNSOLD STOCK pages read active listings from Supabase and show empty states when none exist.
- Admin route checks the signed-in user's staff role server-side using `current_user_is_staff()`; the role table remains in the non-exposed `private` schema and its self-read policy is restricted to the current user.
- A server-only `payment_attempts` table now has a unique `(customer_id, idempotency_key)` constraint. Browser roles have no privileges or policies on this table. Provider webhook events also have a unique `(provider, provider_event_id)` index to prevent duplicate processing.
- Checkout button has an immediate client-side lock and reuses the same idempotency key for uncertain attempts. The API route fails closed and does not collect money because the Omnea adapter and verified webhook flow are not yet implemented.

## Still required before a real launch

This package is an upgraded implementation foundation, not a completed or live marketplace. The following integrations and operational modules remain unfinished and must not be advertised as live:

- Omnea provider-specific checkout, split settlement, signed webhook verification, refund handling, payment reconciliation and server-side order creation.
- Shopify Headless Storefront API product/cart sync and Shopify checkout compatibility confirmation with Omnea.
- Full supplier dashboard (product editing, stock, fulfilment, payouts), complete admin actions, review moderation, supplier offers, customer order tracking and notifications.
- Secure customer delivery-address storage and supplier-only fulfilment address access workflow.
- Automated tests using separate anon/customer/supplier/admin identities, payment-provider sandbox tests, accessibility audit (WCAG 2.2 AA), and manual screen-reader testing with VoiceOver and NVDA.
- Mobile device/browser testing across iOS Safari and Android Chrome, including small screens, zoom to 200–400%, keyboard-only use and slow connections.
- South African legal review for POPIA, Consumer Protection Act, supplier/customer terms, refunds and cancellations.

### Duplicate-payment protection contract

The final provider adapter must create/retrieve a payment attempt using the same stable idempotency key, enforce the unique customer/key constraint, and pass an idempotency key to the payment provider if supported. The server must calculate totals from trusted database prices, create the order and payment attempt atomically, verify signed webhooks, and make webhook processing idempotent. A timeout or browser refresh must first retrieve the existing attempt; it must never blindly create a second charge. The checkout UI must not clear the key until the server confirms a terminal outcome and the order state is reconciled.

### Security notes

- The Supabase service-role key is not included in this package and must remain server-only.
- `payment_attempts` and `webhook_events` intentionally have RLS enabled with no client policies and are inaccessible to browser roles; trusted server code will manage them.
- Staff membership is not self-assignable. Admin assignment must be performed by an authorised project owner through a trusted administrative process.
- Do not run real payments or collect real customer addresses until provider compatibility and the complete checkout workflow are verified.

## Public legal and privacy pages (draft)
The public site now includes `/privacy`, `/terms`, `/popia`, `/cookies`, `/paia`, and `/contact`, linked from the global footer before sign-in. A first-visit cookie notice stores essential-only preferences in local browser storage and can be reopened using the Cookie settings control. No analytics or advertising tracker is configured by this build. The preference interface does not activate optional trackers.

These are draft templates, not legal sign-off. Before production, confirm the operating legal entity and registered address, Information Officer and registration, monitored privacy/support contacts, actual processors and cross-border transfers, retention schedule, PAIA manual, consumer-facing returns/refunds and seller-of-record terms. Have a South African privacy/consumer-law professional review them. Ensure live implementation matches every statement in the notices.

## Pre-production tests
A Playwright test suite, CI workflow and detailed manual release test plan are included:
- `tests/e2e/` — public routes, legal links, cookie preferences, checkout safety, keyboard basics and mobile overflow.
- `docs/PRODUCTION_TEST_PLAN.md` — functional, payment, security, privacy, accessibility, mobile and operations test cases.
- `.github/workflows/ci.yml` — quality checks for pull requests and pushes to `main`.

Run `npm install`, then `npx playwright install`, then `npm run test:e2e`. Tests are a starting point and must be expanded as the real checkout, Shopify, supplier, admin and booking flows are implemented. The mobile Playwright emulation does not replace physical-device testing.

## Expanded workflow modules (development build)

The prior feature build adds supplier dashboard and product-submission screens, supplier fulfilment status transitions, LASTCALL slot creation, customer order history, notifications API, and staff moderation views/endpoints for suppliers, products and reviews. These use the connected Supabase schema and authenticated server-side Supabase client. Staff actions call `current_user_is_staff()` and record audit events.

### Important production limitations

This is not yet a complete production marketplace. Customer order creation and charge capture are intentionally not enabled. There is no verified Omnea adapter, no Shopify Storefront/cart/checkout synchronisation, no split settlement/payout execution, no refund execution, no SMS/email provider, no stock reservation transaction, and no payment-backed LASTCALL booking flow. Do not accept live orders or payments until those are implemented and verified in the provider's sandbox. The supplier dashboard currently covers core listing/fulfilment visibility and LASTCALL slot creation; additional editing, stock adjustment and payout statements remain to be completed. The staff dashboard is a first operational moderation view, not a complete case-management or finance console.

### Environment values still needed

Use `.env.example` as the checklist. Server-only credentials must never use a `NEXT_PUBLIC_` prefix. Keep payment webhook signing secrets and service-role credentials exclusively on the server. Never commit `.env.local` or production secrets.

## OPENMARKET operating model update (23 December 2026)

- Local-first supplier recruitment in Limpopo, with nationwide South African marketplace expansion planned.
- R250 once-off supplier onboarding fee for all products agreed during onboarding. The application form does not collect payment; onboarding payment instructions follow review and written agreement.
- 8.5% retail markup plus 12.5% commission on the agreed supplier base price, disclosed in the supplier agreement.
- 30-day supplier settlement cycle with itemised statements.
- Customer-paid delivery fee, shown before checkout. `delivery_zones` stores only verified areas and fees; no example tariffs are seeded.
- Customer return/refund intake page directs customers to official WhatsApp support; product collection/inspection is coordinated where appropriate without limiting statutory rights.
- Supplier termination uses email as the official channel; phone is secondary assistance.
- New pages: `/policies`, `/returns`, `/supplier/termination`. Checkout includes an area-based delivery quote check.
- New migration: `supabase/migrations/20261223_openmarket_operations.sql` adds configurable delivery zones and customer return requests with RLS.
- Configure `NEXT_PUBLIC_OPENMARKET_WHATSAPP` and `NEXT_PUBLIC_SUPPLIER_EMAIL` before activating the corresponding contact actions.

The new screens do not activate payments, collect onboarding fees, create live orders, send supplier payouts or book couriers. These remain disabled until the relevant provider integrations and workflows are completed and tested.

## Local Supabase setup (important)

Create `.env.local` by copying `.env.example` in the project root. The example includes the Supabase URL and publishable key for the existing OPENMARKET project; it does not include a service-role key. Add your own monitored WhatsApp and supplier email contact values before activating those links. Never put a Supabase service-role key in a `NEXT_PUBLIC_` variable or commit it.

After adding or changing environment variables:
1. Stop the running Next.js server with Ctrl+C.
2. Run `npm run dev` again from this project folder.
3. Open `http://localhost:3000` and check the catalogue.

If the same error remains, confirm `.env.local` is beside `package.json` (not inside `app` or `lib`), and that the variable names match exactly. The Supabase publishable key is safe to expose in the browser only when Row Level Security and policies are correctly configured.
#   o p e n m a r k e t  
 #   o p e n m a r k e t  
 