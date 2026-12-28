# OPENMARKET

**A local-first online marketplace connecting South African shoppers with independent businesses.**

OPENMARKET is a Next.js marketplace project, starting with supplier recruitment in Limpopo and designed to expand across South Africa. The platform is being built to help customers discover products, compare listings and connect with participating suppliers.

> **Project status:** Development build. This repository is an implementation foundation, not a fully operational marketplace. Demo catalogue content may be shown when no approved live products are available. Live checkout, payment collection, supplier payouts and courier booking are not enabled.

 docs/readme-refresh
---
=======
- OPENMARKET is a nationwide South African marketplace with a focus on university student businesses.
- Suppliers control their own product listings, product prices, stock and delivery arrangements.
- No joining, monthly or listing fee is planned.
- Participation and any commercial terms remain subject to a separate agreement.
- Never invent stock, prices, delivery coverage, sales, partner status or commitments.
- Never fake scarcity, stock counts, previous prices, discounts or countdowns.
- Only approved non-food durable products. Skincare/cosmetics need authenticity, sealed packaging, ingredient and expiry checks.
main

## Contents

- [What OPENMARKET includes](#what-openmarket-includes)
- [Business model and rules](#business-model-and-rules)
- [Technology](#technology)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Current implementation](#current-implementation)
- [Planned marketplace features](#planned-marketplace-features)
- [Security and privacy](#security-and-privacy)
- [Testing](#testing)
- [Production launch checklist](#production-launch-checklist)

## What OPENMARKET includes

The project is being developed around these marketplace areas:

| Area | Purpose |
| --- | --- |
| Product catalogue | Browse and search products from approved suppliers. |
| Supplier onboarding | Apply to list products and complete supplier verification. |
| LASTCALL | Discover short-notice service appointment availability. |
| UNSOLD STOCK | Browse genuine supplier-confirmed clearance listings. |
| Customer requests | Allow customers to describe products they are looking for. |
| Supplier tools | Provide listing, fulfilment and appointment-management workflows. |
| Staff tools | Support supplier, product and review moderation. |

Feature availability varies. See [Current implementation](#current-implementation) and [Production launch checklist](#production-launch-checklist).

## Business model and rules

The following commercial assumptions must be preserved unless the business owner formally changes them:

- **Supplier onboarding:** R250 once-off for the products agreed during onboarding. No monthly membership fee is currently planned.
- **Supplier base price:** The supplier provides the agreed base price for each product.
- **Customer product price:** Supplier base price × 1.085 (an 8.5% markup).
- **OPENMARKET commission:** Supplier base price × 0.125 (12.5%) on qualifying completed sales.
- **Illustration:** For a R200 base price, the customer price is R217.00, the commission is R25.00 and the supplier payout before other costs is R175.00. OPENMARKET's gross amount is R42.00 before provider fees, operating costs, refunds and tax.
- Markup, commission, settlement and fulfilment responsibilities must be clearly disclosed and accepted in a separate written supplier agreement.
- Delivery is charged separately to the customer where available and must be shown before checkout.
- Never invent stock quantities, previous prices, discounts, countdowns, scarcity or customer reviews.
- Only approved products may be listed. Food and other restricted product categories require a separate policy decision. Skincare and cosmetics require authenticity, sealed packaging, ingredient and expiry checks.

All monetary calculations in production must use integer cents and trusted server-side logic.

## Technology

- **Application:** Next.js 14, React 18 and TypeScript
- **Styling:** Tailwind CSS
- **Database and authentication:** Supabase
- **Commerce direction:** Shopify Headless, subject to architecture and payment compatibility confirmation
- **Testing:** Playwright
- **Deployment:** Vercel

Node.js 20 LTS and npm are recommended.

## Getting started

### Requirements

- Node.js 20 LTS
- npm
- Git
- Access to the configured Supabase project for database-backed features

### Install and run

1. Clone the repository and open its folder in a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the example environment file:

   **Windows PowerShell**
   ```powershell
   Copy-Item .env.example .env.local
   ```

   **macOS / Linux**
   ```bash
   cp .env.example .env.local
   ```

4. Review the values in `.env.local`. Add only the credentials required for the features you are testing.
5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

The demo storefront is designed to render without Shopify credentials. Supabase-backed functionality requires the correct environment configuration.

## Environment variables

Use `.env.example` as the configuration checklist. Common public variables include:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

Optional contact actions may also require:

- `NEXT_PUBLIC_OPENMARKET_WHATSAPP`
- `NEXT_PUBLIC_SUPPLIER_EMAIL`

Set the production site URL to the approved production domain in the Vercel environment settings.

**Secret handling**

- Never commit `.env.local`, access tokens, passwords or production secrets.
- Never expose a Supabase service-role key or payment-provider secret through a `NEXT_PUBLIC_*` variable.
- Keep privileged credentials and payment webhook signing secrets on the server only.
- The Supabase publishable key is designed for client use, but it is safe only when Row Level Security (RLS) is correctly configured.

After changing environment variables, restart the development server.

## Project structure

| Path | Responsibility |
| --- | --- |
| `app/` | Next.js routes, pages, layouts and API endpoints |
| `components/` | Shared interface and interactive components |
| `lib/` | Business logic, pricing, integrations and helpers |
| `lib/demo-data.ts` | Demo products, categories and sample data |
| `lib/supabase/` | Supabase browser/server clients and helpers |
| `supabase/` | Database schema and migrations |
| `docs/` | Developer and production test documentation |
| `tests/e2e/` | Playwright end-to-end tests |
| `.github/workflows/` | Continuous integration workflows |

## Current implementation

The repository contains development implementations for:

- Supabase browser and server clients, authentication helpers and middleware.
- Email/password sign-in, sign-up, email callback handling and protected account access.
- Public catalogue reads for approved, in-stock product rows, with clearly labelled demo fallback content.
- Supplier applications that remain pending for review.
- Supplier dashboard and product-submission foundations.
- LASTCALL appointment-slot and UNSOLD STOCK listing reads.
- Customer request and order-history interface foundations.
- Staff moderation foundations and server-side staff-role checks.
- Accessibility improvements, cookie preference controls and draft legal/privacy pages.
- Payment-attempt and webhook-event database safeguards.
- Playwright tests and a CI workflow.

Implementation status can change as the project evolves. Review the code and tests before relying on any feature in a live business process.

## Planned marketplace features

The following work remains part of the product roadmap:

1. **Expandable product categories:** Build a category and subcategory system that can grow as new product types and supplier industries are added. Each product must belong to its own appropriate category.
2. **Supplier category listings:** Let each supplier manage products within the categories they participate in. The proposed listing allowance is 10 or 15 products per category per supplier; the exact limit and any listing price must be confirmed before implementation.
3. **Catalogue discovery:** Add category navigation, subcategory browsing, search, filters and category-specific product views while preserving the existing catalogue.
4. **Supplier and staff workflows:** Complete product editing, stock management, approvals, moderation and audit history.
5. **Commerce integration:** Complete Shopify product/cart integration only after the checkout architecture is agreed.
6. **Payments and settlements:** Implement a verified payment-provider integration, webhook processing, refunds, reconciliation and supplier settlement only after provider compatibility is confirmed.
7. **Fulfilment:** Complete supplier order acceptance, dispatch, delivery status and customer tracking.
8. **Marketplace operations:** Complete customer requests/offers, reviews, support and reporting.

### Category design principles

The category system should be data-driven rather than hard-coded into individual page components. This will allow OPENMARKET to add categories without redesigning the whole catalogue.

The proposed approach is to:

- Store categories and subcategories in the database, with stable IDs and URL-friendly slugs.
- Link each product to its category and, where relevant, a subcategory.
- Allow authorised staff to create, rename, reorder, activate and deactivate categories.
- Let suppliers choose from active categories when submitting or editing a product.
- Enforce any per-supplier, per-category listing allowance on the server, not only in the browser.
- Keep category browsing, search and filters compatible with existing approved-product queries.
- Migrate existing product records safely and provide a fallback for products that have not yet been assigned a category.
- Avoid deleting categories that still have products; use a controlled reassignment or deactivation process.

**No category-system database or interface changes should be made until the proposed structure, listing allowance and pricing rules have been reviewed and approved.**

## Security and privacy

- Apply and test RLS policies before exposing database records to customers or suppliers.
- Never trust prices, stock, commissions, user roles or payment status supplied by the browser.
- Verify payment webhook signatures and process events idempotently.
- Protect delivery addresses and share them only with the supplier and delivery personnel who need them for the relevant fulfilment.
- Do not collect card PINs, online banking passwords or full card details in OPENMARKET forms.
- Use approved payment-provider checkout components.
- Keep staff privileges server-validated; users must not be able to grant themselves staff access.
- Review POPIA, the Consumer Protection Act, supplier/customer terms, returns, refunds and privacy notices with qualified South African legal counsel before launch.

The public legal and privacy pages are draft templates. Confirm the operating legal entity, Information Officer, contact details, processors, cross-border transfers and retention practices before production.

## Testing

Install dependencies and run the available checks:

```bash
npm install
npm run
```

Review the scripts listed by `npm run` in `package.json` for the exact available commands.

For end-to-end tests, install the required browser binaries if needed:

```bash
npx playwright install
npm run test:e2e
```

See `docs/PRODUCTION_TEST_PLAN.md` for the broader release test plan. Automated tests do not replace physical-device, payment-sandbox, security or accessibility testing.

## Production launch checklist

Do not treat the site as ready to accept real orders or payments until the following are completed and verified:

- [ ] Confirm the final marketplace, seller-of-record and supplier agreement structure.
- [ ] Complete and test supplier onboarding, product approval and category management.
- [ ] Complete Shopify Headless product/cart integration if Shopify remains the chosen commerce architecture.
- [ ] Obtain written confirmation that the selected payment provider supports the required South African checkout and settlement model.
- [ ] Implement signed webhooks, idempotent payment processing, order creation, refunds and reconciliation.
- [ ] Implement supplier fulfilment, customer tracking and delivery-address access controls.
- [ ] Complete supplier statements and actual settlement workflows.
- [ ] Complete security, RLS, privacy, legal and accessibility reviews.
- [ ] Run payment-provider sandbox tests and the full production test plan.
- [ ] Configure production environment variables, domain, monitoring, backups and support contacts.

Until these items are completed, do not advertise checkout, payment collection, supplier payouts or courier bookings as operational.

---

## Project status

OPENMARKET is being built iteratively. Keep this README aligned with the actual code: when a feature is implemented, tested and released, update its status here. Do not describe planned or placeholder functionality as live.
