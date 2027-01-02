import Link from "next/link";

const supportEmail = "openmarket323@gmail.com";

export default function LegalFooter() {
  return (
    <footer className="legal-footer">
      <div className="legal-footer-inner">
        <div>
          <Link href="/" className="site-brand">
            OPEN<span>MARKET</span>.
          </Link>
          <p className="mt-3 text-sm leading-6 max-w-sm">
            What you need. What businesses have. One connection. Starting locally in Limpopo with a nationwide South
            African vision.
          </p>
          <p className="mt-3 text-sm">
            Business and customer support:{" "}
            <a className="font-semibold underline" href={`mailto:${supportEmail}`}>
              {supportEmail}
            </a>
          </p>
          <small className="block mt-3">
            Development build. Live customer payments, supplier payouts and courier bookings are disabled until
            verified provider integrations are connected.
          </small>
        </div>

        <nav aria-label="Marketplace links" className="footer-explore">
          <h2>Explore</h2>
          <Link href="/products">Shop products</Link>
          <Link href="/lastcall">LASTCALL slots</Link>
          <Link href="/unsold-stock">UNSOLD STOCK</Link>
          <Link href="/requests">Customer requests</Link>
          <Link href="/supplier">Sell on OPENMARKET</Link>
          <Link href="/account">My account</Link>
        </nav>

        <div>
          <h2>Legal &amp; help</h2>
          <nav aria-label="Legal and help links" className="legal-links">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/popia">POPIA &amp; your rights</Link>
            <Link href="/terms">Terms &amp; Conditions</Link>
            <Link href="/cookies">Cookie Policy</Link>
            <Link href="/paia">PAIA information</Link>
            <Link href="/contact">Contact &amp; privacy</Link>
            <Link href="/policies">Marketplace policies</Link>
            <Link href="/returns">Returns &amp; refunds</Link>
            <Link href="/supplier/termination">Supplier termination</Link>
          </nav>
        </div>

        <small>© {new Date().getFullYear()} OPENMARKET. All rights reserved.</small>
      </div>
    </footer>
  );
}
