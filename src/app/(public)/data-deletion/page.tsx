import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function DataDeletionPage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">{branding.name} — Data Rights & Deletion</h1>
        <Link href="/" className="text-sm font-semibold text-[var(--ink-900)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] p-6 space-y-4 text-xs leading-relaxed text-[var(--ink-700)]">
        <div className="text-[10px] font-mono uppercase text-[var(--ink-500)]">
          TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING
        </div>
        <p>
          You have the right to request deletion of your personal data, credentials, and hardware device
          tokens recorded by {branding.fullName}.
        </p>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">Anonymization vs Accounting Retention</h2>
          <p>
            When a deletion request is processed:
          </p>
          <ul className="list-disc ps-5 space-y-1">
            <li>Your personal login profile, password hashes, and device tokens are permanently wiped.</li>
            <li>Historical accounting and financial transactions are retained in anonymized format for the statutory reconciliation period required by local tax and accounting regulations.</li>
          </ul>
        </div>
        <div className="space-y-1.5 pt-2">
          <h2 className="text-sm font-bold text-[var(--ink-900)]">How to Submit a Request</h2>
          <p>
            You can trigger account closure directly in Settings ➔ Security, or email our Data Protection officer at:{" "}
            <span className="font-mono font-semibold text-[var(--ink-900)]">kkgstore.official@gmail.com</span>
          </p>
        </div>
      </div>
    </main>
  );
}
