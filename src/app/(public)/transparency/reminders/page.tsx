import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function TransparencyRemindersPage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">{branding.name} — How Reminders Work</h1>
        <Link href="/" className="text-sm font-semibold text-[var(--ink-900)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] p-6 space-y-4 text-xs leading-relaxed text-[var(--ink-700)]">
        <div className="text-[10px] font-mono uppercase text-[var(--ink-500)]">
          TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING
        </div>
        <p>
          At {branding.fullName}, payment reminders are designed to be courteous, respectful, and helpful.
        </p>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Strict Quiet Hours</h2>
          <p>
            No reminders or alerts are ever sent between 10:00 PM and 8:00 AM Pakistan Standard Time.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Zero Public Shaming</h2>
          <p>
            Reminders are delivered privately to the verified customer. We never send messages to guarantors,
            family members, or third parties, and we never publish public defaulter lists.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Opting Out</h2>
          <p>
            Customers may adjust their reminder channel preferences or opt out by notifying the store
            or clicking the opt-out link in digital reminder receipts.
          </p>
        </div>
      </div>
    </main>
  );
}
