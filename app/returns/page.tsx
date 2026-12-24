import Link from "next/link";

export default function ReturnsPage() {
  const number = (process.env.NEXT_PUBLIC_OPENMARKET_WHATSAPP || "").replace(/\D/g, "");
  const supportMessage = encodeURIComponent("Hello OPENMARKET. I need help with a return or refund. My order number is: [ORDER NUMBER]. The issue is: [DESCRIBE ISSUE].");
  const whatsapp = number ? `https://wa.me/${number}?text=${supportMessage}` : null;
  return <main className="container py-12 min-h-screen max-w-4xl">
    <Link href="/" className="text-leaf font-bold">← Storefront</Link>
    <p className="eyebrow mt-8">Customer care</p><h1 className="text-4xl font-black mt-2">Returns & refunds</h1>
    <p className="text-stone-600 leading-7 mt-4">Contact OPENMARKET first so we can verify the order, understand the issue and coordinate an appropriate return or remedy.</p>
    <section className="soft-card p-6 mt-8">
      <h2 className="font-black text-xl">Start a return or refund request</h2>
      <ol className="list-decimal pl-5 mt-4 space-y-3 text-sm text-stone-600">
        <li>Contact OPENMARKET through the official WhatsApp support channel.</li>
        <li>Provide your order number, product name and a clear description of the problem.</li>
        <li>Share photographs or a short video where useful. Do not send payment-card details, passwords or banking PINs.</li>
        <li>Wait for OPENMARKET to confirm the return method. Where appropriate, we will arrange product collection or another suitable return method.</li>
        <li>The returned product may be inspected and documented before the applicable remedy is completed.</li>
      </ol>
      <div className="mt-6">{whatsapp ? <a className="inline-flex rounded-full bg-green-700 text-white px-6 py-3 font-bold" href={whatsapp} target="_blank" rel="noreferrer">Contact OPENMARKET on WhatsApp</a> : <p className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-sm">WhatsApp support is not yet configured in this build. Add the official support number to <code>NEXT_PUBLIC_OPENMARKET_WHATSAPP</code> before launch.</p>}</div>
    </section>
    <section className="soft-card p-6 mt-5"><h2 className="font-black text-xl">How we prevent misuse</h2><p className="text-sm text-stone-600 mt-2 leading-7">OPENMARKET records the order, complaint, return handover and inspection outcome. A refund is not automatically issued solely because a message is received. However, collection or inspection will not be used to delay or remove any remedy a customer is legally entitled to under South African law.</p></section>
    <p className="text-xs text-stone-500 mt-5">This page is an operational summary, not a replacement for the final customer terms. Statutory cooling-off rights, defective-goods remedies and applicable exceptions remain in force.</p>
  </main>;
}
