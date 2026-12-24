import Link from "next/link";

export default function SupplierTerminationPage() {
  const email = process.env.NEXT_PUBLIC_SUPPLIER_EMAIL || "";
  const subject = encodeURIComponent("Official Request to Terminate OPENMARKET Supplier Partnership");
  const body = encodeURIComponent("Dear OPENMARKET Team,\n\nI am writing on behalf of [Business Name] to formally request termination of our supplier partnership with OPENMARKET.\n\nBusiness name: [Business Name]\nContact person: [Full Name]\nRegistered email: [Email Address]\nContact number: [Phone Number]\n\nPlease acknowledge receipt and advise us of outstanding orders, payments or other matters requiring settlement. Please send written confirmation once termination arrangements are complete.\n\nKind regards,\n[Full Name]\n[Business Name]");
  return <main className="container py-12 min-h-screen max-w-3xl">
    <Link href="/supplier" className="text-leaf font-bold">← Supplier information</Link>
    <p className="eyebrow mt-8">Supplier support</p><h1 className="text-4xl font-black mt-2">Request to leave OPENMARKET</h1>
    <p className="text-stone-600 leading-7 mt-4">Email is the official channel for supplier termination requests. A phone call can be used to ask questions or get help, but the written email is the formal record.</p>
    <section className="soft-card p-6 mt-7"><h2 className="font-black text-xl">What happens next?</h2><ol className="list-decimal pl-5 mt-4 space-y-2 text-sm text-stone-600"><li>Send an email from the supplier's registered business email address.</li><li>Include the business name and authorised contact person's details.</li><li>OPENMARKET acknowledges the request and verifies authority.</li><li>Outstanding orders, refunds and supplier payments are reconciled.</li><li>Product listings are removed according to the agreed termination arrangements.</li><li>OPENMARKET sends written confirmation.</li></ol>
    {email ? <a className="inline-flex mt-6 rounded-full bg-ink text-white px-6 py-3 font-bold" href={`mailto:${email}?subject=${subject}&body=${body}`}>Prepare termination email</a> : <p className="mt-6 rounded-xl bg-amber-50 border border-amber-300 p-4 text-sm">The official supplier email address must be configured in <code>NEXT_PUBLIC_SUPPLIER_EMAIL</code> before this email button can be activated.</p>}</section>
  </main>;
}
