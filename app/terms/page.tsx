import LegalPage from "@/components/LegalPage";

export default function TermsPage() {
  return (
    <LegalPage title="Terms and Conditions" updated="23 December 2026">
      <p>
        These draft terms explain the proposed rules for using OPENMARKET, a marketplace intended to connect
        customers with independent suppliers in South Africa. They must be reviewed and completed by a South
        African attorney before the website accepts live orders or payments.
      </p>
      <h2>1. Marketplace role</h2>
      <p>
        OPENMARKET provides an online platform for discovering products and connecting customers with independent
        suppliers. Unless a final transaction clearly states otherwise, suppliers remain responsible for the
        accuracy, quality, lawful sale, packaging, stock and fulfilment of their products. The final contract
        structure and who is the seller of record must be confirmed before launch.
      </p>
      <h2>2. Accounts and acceptable use</h2>
      <p>
        Users must provide accurate information, protect their login details and use the service lawfully. Users
        may not impersonate others, submit false reviews, interfere with the website, upload unlawful content or
        list prohibited, counterfeit or unsafe goods. Accounts may be restricted after a fair investigation of
        suspected misuse.
      </p>
      <h2>3. Supplier applications, onboarding and listings</h2>
      <p>
        The proposed supplier onboarding fee is R250 once-off, covering initial setup and all products agreed
        during onboarding, with no monthly membership fee planned. Applying does not guarantee approval, and the
        application form does not collect payment. Suppliers may sell only after verification, written acceptance
        of the separate supplier agreement and onboarding confirmation. Suppliers must provide accurate
        descriptions, genuine images, stock quantities, prices and any legally required product information.
        OPENMARKET may reject or remove listings that breach law or platform rules.
      </p>
      <h2>4. Prices, markup and commission</h2>
      <p>
        The current proposed model is a customer-facing product price calculated by adding an 8.5% platform markup
        to the supplier&apos;s base price, plus any disclosed delivery charge and applicable taxes. A 12.5%
        commission is proposed to be deducted from the supplier&apos;s base price on qualifying completed orders,
        with a proposed 30-day supplier settlement cycle. These are proposed commercial terms, not a charge that
        is active in this demo. The final checkout must clearly disclose the total payable amount, delivery fee
        and supplier settlement calculation before confirmation.
      </p>
      <h2>5. Orders and payments</h2>
      <p>
        An order is not confirmed until the website displays a successful confirmation from the authorised payment
        provider and records the order. Payment processing is not yet enabled in this build. Never send card
        details or banking passwords through messages. Payment methods, settlement timing, split payments,
        provider fees and failed-payment handling must be confirmed and published before launch.
      </p>
      <h2>6. Delivery and risk</h2>
      <p>
        Under the current operating model, delivery is charged separately to the customer. Delivery availability
        and fees are checked by area and must be displayed before payment. The final checkout must identify the
        responsible fulfilment arrangement, delivery fee, estimate, tracking process and when responsibility for
        loss or damage transfers, in a manner consistent with consumer law.
      </p>
      <h2>7. Cancellations, returns and refunds</h2>
      <p>
        Customers may have rights under the Consumer Protection Act, Electronic Communications and Transactions Act
        and other applicable law. Nothing in these terms removes statutory rights. A final policy must explain
        cooling-off rights where applicable, defective goods, incorrect goods, non-delivery, cancellations, refund
        timelines, return shipping and exceptions. Customers initiate return requests through OPENMARKET&apos;s
        official WhatsApp support channel so orders can be verified and return collection or inspection coordinated
        where appropriate.
      </p>
      <h2>8. LASTCALL and UNSOLD STOCK</h2>
      <p>
        LASTCALL offers may cover unused service appointments or time slots. UNSOLD STOCK listings must represent
        genuine available clearance stock. Availability, service details, expiry/booking deadlines and cancellation
        terms must be accurate. No false scarcity, fake discounts or invented previous prices are permitted.
      </p>
      <h2>9. Customer requests and reviews</h2>
      <p>
        Requests should contain only information needed to match suppliers. Public request pages must not expose
        street addresses or private contact details. Reviews should relate to genuine purchases or bookings, may be
        moderated for unlawful or abusive content, and must not be fabricated or selectively manipulated.
      </p>
      <h2>10. Complaints and support</h2>
      <p>
        Customers should first contact OPENMARKET through the <a href="/contact">contact page</a>. The final
        policy must state response channels and realistic service hours. Statutory rights to approach relevant
        regulators or dispute-resolution bodies remain unaffected.
      </p>
      <h2>11. Liability and changes</h2>
      <p>
        Any limitation of liability must be lawful, fair and clearly disclosed. Nothing here excludes liability that
        cannot legally be excluded, including applicable consumer rights. OPENMARKET may update these terms with
        notice where appropriate.
      </p>
      <h2>12. Governing law</h2>
      <p>
        South African law is intended to govern the platform terms, subject to mandatory consumer protections and
        the jurisdiction of competent courts or regulators.
      </p>
    </LegalPage>
  );
}
