import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function RefundPolicyPage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">{branding.name} — Delivery & Return Policy</h1>
        <Link href="/" className="text-sm font-semibold text-[var(--ink-900)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] p-6 space-y-4 text-xs leading-relaxed text-[var(--ink-700)]">
        <div className="text-[10px] font-mono uppercase text-[var(--ink-500)]">
          TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING
        </div>
        <p>
          This policy applies to physical retail goods, counter sales, and home delivery orders placed
          with {branding.fullName}.
        </p>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Returns & Exchanges</h2>
          <p>
            Unopened non-perishable grocery and karyana items may be returned or exchanged within 48 hours
            of purchase with original receipt or verified ledger record.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Perishable Goods</h2>
          <p>
            Dairy, bakery, and temperature-sensitive fresh items must be inspected upon counter handover or
            delivery. Damaged or expired items will be credited back to your khata ledger immediately upon verification.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Record-Keeping Disclaimer</h2>
          <p>
            KKGS Khata is a digital ledger application, not an escrow or payment gateway. All refund settlements
            are executed directly by the store in cash, replacement goods, or ledger balance adjustments.
          </p>
        </div>
      </div>
    </main>
  );
}
