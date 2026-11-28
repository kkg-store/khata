import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function PrivacyPolicyPage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{branding.fullName} — Privacy Policy</h1>
        <Link href="/login" className="text-sm font-semibold text-[var(--kkgs-primary)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          <strong>Policy Version: 2026-01</strong> — Effective for {branding.name} Khata ({branding.fullName}).
        </p>
        <p>
          We collect only the information needed to operate your digital ledger (khata), verify your
          identity via email OTP, deliver payment reminders, and protect your account against
          unauthorized access.
        </p>
        <p>
          Customer ledger records are strictly isolated per shop and per verified customer account.
          Private attachments such as payment screenshots and digital signatures are stored securely
          and served only over short-lived authenticated links.
        </p>
        <p>
          You may request account or data deletion from your account settings; active unsettled
          accounting records are retained as required for financial reconciliation while personal
          login identifiers are anonymized.
        </p>
      </div>
    </main>
  );
}
