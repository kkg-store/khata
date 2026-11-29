import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function TransparencyTrustScorePage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">{branding.name} — Customer Trust Score</h1>
        <Link href="/" className="text-sm font-semibold text-[var(--ink-900)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] p-6 space-y-4 text-xs leading-relaxed text-[var(--ink-700)]">
        <div className="text-[10px] font-mono uppercase text-[var(--ink-500)]">
          TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING
        </div>
        <p>
          The Customer Trust Score in KKGS Khata is an internal merchant aid designed to recognize reliable
          on-time payment behavior.
        </p>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">What Influences the Score</h2>
          <p>
            The score is calculated purely from transactional history: on-time settlement frequency, payment
            reliability, and dispute history. Sensitive attributes such as religion, gender, ethnicity, or government
            IDs are strictly excluded.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Merchant Discretion & Dispute</h2>
          <p>
            The trust score does not automate credit rejection; shop owners retain full manual discretion to adjust
            credit limits, and customers may review or dispute any contested entries.
          </p>
        </div>
      </div>
    </main>
  );
}
