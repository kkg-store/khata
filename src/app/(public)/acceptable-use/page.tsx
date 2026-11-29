import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function AcceptableUsePage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">{branding.name} — Acceptable Use Policy</h1>
        <Link href="/" className="text-sm font-semibold text-[var(--ink-900)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] p-6 space-y-4 text-xs leading-relaxed text-[var(--ink-700)]">
        <div className="text-[10px] font-mono uppercase text-[var(--ink-500)]">
          TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING
        </div>
        <p>
          This Acceptable Use Policy governs all ledger entries, customer messaging, and retail
          operations conducted through {branding.fullName}.
        </p>
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Debt-Collection & Messaging Conduct</h2>
          <p>
            Payment reminders must be courteous, factual, and strictly transactional. The following
            actions are strictly prohibited:
          </p>
          <ul className="list-disc ps-5 space-y-1">
            <li>Threatening, abusive, or harassing messages sent to customers.</li>
            <li>Publishing public &quot;defaulter lists&quot; or revealing debt balances to family members, guarantors, or third parties.</li>
            <li>Sending reminders outside permitted hours (10:00 PM to 8:00 AM PKT quiet hours).</li>
            <li>Using unofficial messaging scrapers or unauthorized automated dialers.</li>
          </ul>
        </div>
        <div className="space-y-2 pt-2">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Ledger Integrity</h2>
          <p>
            Users must accurately document retail transactions. Manipulating timestamps, falsifying receipts,
            or storing unlawful media is grounds for immediate account suspension.
          </p>
        </div>
      </div>
    </main>
  );
}
