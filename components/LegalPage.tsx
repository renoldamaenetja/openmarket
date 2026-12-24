import Link from "next/link";
import type { ReactNode } from "react";

export default function LegalPage({ title, updated = "22 December 2026", children }: { title: string; updated?: string; children: ReactNode }) {
  return <main className="container legal-page"><p className="eyebrow">OPENMARKET · LEGAL INFORMATION</p><h1>{title}</h1><p className="legal-updated">Draft for review · Last updated: {updated}</p><div className="legal-notice"><strong>Important:</strong> This is a working website draft, not legal advice or confirmation of legal compliance. Before launch, the responsible legal entity, contact details, service providers, retention periods and operating processes must be confirmed and this wording reviewed by a South African privacy/consumer-law professional.</div><article className="legal-content">{children}</article><p><Link href="/">← Back to OPENMARKET</Link></p></main>;
}
