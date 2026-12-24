# OPENMARKET pre-production test plan

This is the test plan to execute before any public launch. Automated browser tests are a starting point, not proof of production readiness. Use staging data and payment-provider sandbox credentials only. Never run payment tests against real customers or live funds.

## Test environment and rules
- Separate development, staging and production projects/credentials.
- Seed staging with synthetic customers, suppliers, products and orders only.
- Use provider sandbox mode and signed test webhooks.
- Never put service-role keys, payment secrets or webhook secrets in browser code, screenshots, test reports or Git.
- Record build SHA, browser/device, test date, tester, result and evidence for every manual test.
- Block deployment on any unresolved critical/high security defect, duplicate charge, cross-customer data leak, or failed payment reconciliation.

## Automated test commands
- `npm run typecheck`
- `npm run lint`
- `npm run test:e2e`
- `npm run test:e2e:report`
- `npm run build`

## Functional test cases
| ID | Area | Test | Expected result |
|---|---|---|---|
| PUB-01 | Public pages | Open homepage and all public routes while signed out | Pages load; no login wall |
| PUB-02 | Legal | Open privacy, terms, POPIA, PAIA, cookies and contact from footer | Each page is reachable before login |
| AUTH-01 | Registration | Register with valid details and verify email | Account is created once; verification required as configured |
| AUTH-02 | Registration | Submit invalid email/weak password | Clear validation; no account created |
| AUTH-03 | Login | Login/logout and expired session | Correct access; protected pages reject expired session |
| AUTH-04 | Roles | Customer attempts supplier/admin route | Denied server-side; no privileged data returned |
| CAT-01 | Catalogue | Search, filter, sort and open product | Correct approved products and prices only |
| CAT-02 | Listing | Draft/rejected product URL opened directly | Not publicly visible |
| CART-01 | Cart | Add/update/remove products; refresh page | Correct totals and persisted cart behavior |
| CART-02 | Multi-supplier | Add items from two suppliers | Fulfilment is split by supplier; customer sees one clear checkout summary |
| PRICE-01 | Pricing | Verify 8.5% customer markup and 12.5% commission | Calculations use integer cents; rounding policy is consistent and disclosed |
| PAY-01 | Payment | Valid sandbox payment | One payment attempt; verified server-side status |
| PAY-02 | Payment | Double-click/tap pay rapidly | One idempotent payment attempt; no duplicate charge |
| PAY-03 | Payment | Retry same request/key after timeout | Existing attempt returned/reconciled; no second charge |
| PAY-04 | Payment | Tamper with amount/currency/customer/order in browser request | Server ignores/rejects tampered values; authoritative totals come from database |
| PAY-05 | Webhooks | Send valid webhook twice | Event processed once; duplicate acknowledged safely |
| PAY-06 | Webhooks | Invalid signature or altered payload | Rejected; no order marked paid |
| PAY-07 | Payment | Provider timeout / pending / failed / cancelled | Accurate state shown; no false success |
| ORD-01 | Orders | Supplier A receives order containing A's items | Supplier A cannot see supplier B's items or unrelated orders |
| ORD-02 | Address | Supplier opens assigned fulfilment | Only assigned supplier can access minimum necessary delivery address |
| ORD-03 | Orders | Supplier updates dispatch/tracking/delivery | Customer sees valid status and timestamps |
| REF-01 | Refunds | Full and partial refund in sandbox | Ledger, provider, customer and supplier balances reconcile |
| PAYOUT-01 | Payouts | Calculate supplier settlement | Correct base price, commission, fees, refunds and payable balance; human approval before transfer |
| SUP-01 | Supplier | Apply, approve, reject and suspend supplier | Only approved suppliers can publish/sell |
| SUP-02 | Supplier | Supplier edits another supplier's product/order | Denied by server and RLS |
| LC-01 | LASTCALL | Book available slot; two users attempt final slot | Only one confirmed booking; no overbooking |
| LC-02 | LASTCALL | Cancel/expire booking | Slot and refund/cancellation policy handled consistently |
| US-01 | UNSOLD STOCK | List clearance item with quantity and end date | Real quantity/price/date shown; expired/zero stock cannot be bought |
| REQ-01 | Requests | Customer posts request with province/town | Public view excludes street address, phone and email |
| REQ-02 | Offers | Supplier responds to eligible request | Only authorised supplier can submit; customer can compare offers |
| REV-01 | Reviews | Verified buyer submits review | One review per eligible purchase/booking rule; moderation applied |
| REV-02 | Reviews | Unverified user attempts review or spam | Rejected or queued for moderation |
| ADM-01 | Admin | Non-staff calls admin APIs directly | 403/denied; no data leakage |
| ADM-02 | Admin | Staff action changes supplier/order/refund | Permission checked server-side; audit event recorded |
| SEC-01 | RLS | User A requests User B profile, addresses, orders, requests | No unauthorised rows or fields returned |
| SEC-02 | Secrets | Inspect JS bundles, source maps, network and Git history | No service-role/payment/webhook secrets exposed |
| SEC-03 | Input | XSS, SQL injection strings, oversized payloads, invalid UUIDs | Safely rejected/encoded; no execution or database compromise |
| SEC-04 | Abuse | Rate-limit login, requests, offers, reviews and checkout | Abuse throttled; safe error responses |
| SEC-05 | Uploads | Upload unsupported/oversized/malicious file | Rejected; safe storage policy and access control |
| PRIV-01 | Privacy | Cookie banner first visit | Optional tracking off until valid consent; reject is as easy as accept |
| PRIV-02 | Privacy | Change/revoke cookie choices | Preference saved; optional tags stop firing after revoke |
| PRIV-03 | Privacy | Submit access/correction/deletion objection request | Request securely routed, verified and tracked within applicable legal timelines |
| PRIV-04 | Privacy | Delete/export account request | Retention exceptions documented; no unlawful deletion of required records |
| PRIV-05 | Privacy | Inspect logs and analytics | No unnecessary personal data, passwords, tokens or full payment details |
| A11Y-01 | Accessibility | Keyboard-only navigation | All controls reachable, ordered and visibly focused |
| A11Y-02 | Accessibility | VoiceOver/NVDA page and form reading | Labels, headings, errors, status updates and landmarks understandable |
| A11Y-03 | Accessibility | 200%, 300%, 400% zoom and high contrast | Content usable without loss of essential function |
| A11Y-04 | Accessibility | Reduced motion preference | Nonessential animation reduced/disabled |
| MOB-01 | Mobile | iOS Safari and Android Chrome | No clipped controls, broken navigation or horizontal overflow |
| PERF-01 | Performance | Slow 3G, image-heavy catalogue and repeated navigation | Useful loading states; no broken layout or duplicate submissions |
| OPS-01 | Operations | Backup restore drill | Backup restored and verified within recovery targets |
| OPS-02 | Operations | Simulate provider outage and webhook delay | Safe degraded state; reconciliation queue catches up |
| OPS-03 | Operations | Monitor errors, failed jobs and payment mismatch | Alerts reach responsible operator; incident runbook followed |

## Required manual sign-off
- [ ] Product owner signs off customer journeys and fees.
- [ ] Supplier representative signs off onboarding, fulfilment and settlement statements.
- [ ] Finance owner reconciles sandbox payment and payout ledger.
- [ ] Security reviewer signs off RLS, API authorization, secrets, webhook signatures and rate limits.
- [ ] Accessibility reviewer completes WCAG 2.2 AA review and assistive-technology checks.
- [ ] South African legal reviewer approves POPIA/PAIA, CPA, terms, supplier agreement, cookies, refunds and cancellation wording.
- [ ] Operations owner verifies backups, alerts, support and incident response.
- [ ] All critical/high issues closed; medium/low issues have accepted owners and deadlines.

## Release gate
Do not deploy until every required integration is connected and sandbox-tested, all mandatory sign-offs are complete, no critical/high defects remain, and the production rollback/backup plan has been rehearsed.

## Additional supplier and staff workflow checks

| ID | Scenario | Expected result |
|---|---|---|
| SUP-01 | Unauthenticated visitor opens supplier dashboard | Redirected to sign-in |
| SUP-02 | Customer attempts supplier product API | 403; no product created |
| SUP-03 | Pending supplier attempts product submission | 403; no product created |
| SUP-04 | Approved supplier submits valid product | Saved as `pending_review`, never immediately public |
| SUP-05 | Supplier submits negative price, fractional stock or oversized title | 400; no row created |
| SUP-06 | Supplier attempts to update another supplier's fulfilment | No row changed |
| SUP-07 | Supplier sends invalid fulfilment transition | 409; state unchanged |
| SUP-08 | Supplier creates a past or invalid LASTCALL slot | 400; no slot created |
| ADM-01 | Customer calls supplier approval endpoint | 403 |
| ADM-02 | Staff approves supplier | Status changes and audit record is written |
| ADM-03 | Staff publishes product | Product status becomes active |
| ADM-04 | Staff moderates review | Status changes and audit record is written |
| ADM-05 | Staff without database permission attempts financial write | Denied by RLS/database permissions |
| CUS-01 | Customer opens order history | Only their own orders are returned |
| CUS-02 | Customer reads notifications | Only their own notifications are returned |
| CUS-03 | Customer marks another user's notification read | No row changed |

## Release blockers that tests cannot remove

- A verified Omnea merchant/marketplace account, written confirmation of split settlement and refund support, and sandbox credentials are required before payment tests can pass.
- Shopify store credentials and a configured headless sales channel are required before live product/cart/order synchronisation can pass.
- Email/SMS provider credentials and verified sender identities are required before notification delivery can pass.
- Real supplier, customer, and staff test accounts plus test fixtures are required for end-to-end role tests.
- Legal review and confirmed business/Information Officer contact details are required before legal pages are final.
- Manual assistive-technology and physical-device testing must be performed by a tester; a browser automation suite cannot certify WCAG conformance.

Run the role-protection smoke tests with `npm run test:e2e -- tests/e2e/role-protection.spec.ts` against a local development server. The test suite must be configured with `webServer` or run while `npm run dev` is active. These anonymous tests do not replace authenticated tests using seeded customer, supplier and staff accounts.

## OPENMARKET local-first operations update

- Verify the supplier page displays the R250 once-off onboarding fee and clearly says the application form does not collect payment.
- Verify supplier terms show the 8.5% markup, 12.5% commission, 30-day settlement and customer-paid delivery arrangement.
- Apply `supabase/migrations/20261223_openmarket_operations.sql` after the existing staff-role migration.
- As an authorised staff account, create a delivery zone using a verified town, province and fee. Confirm it is inactive by default unless staff deliberately enables it.
- As a public visitor, query a configured active delivery zone and confirm the exact fee is displayed. Query an unconfigured area and confirm no fee is invented and no payment is collected.
- As an authorised staff account, log a return request received through WhatsApp, mark evidence received where applicable, and update its case status.
- Confirm anon and ordinary authenticated users cannot read or change staff return case records or inactive delivery zones.
- Confirm the returns page directs customers to official WhatsApp support only when a number is configured.
- Confirm the supplier termination page prepares an email only when the official supplier email is configured.
- Confirm no onboarding fee, order payment, refund, courier booking or supplier payout is processed by this build.
