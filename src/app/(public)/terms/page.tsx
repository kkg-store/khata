import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function TermsPage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{branding.fullName} — Terms of Service</h1>
        <Link href="/login" className="text-sm font-semibold text-[var(--kkgs-primary)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          By using {branding.name} Khata ({branding.fullName}), you agree to provide accurate contact
          and transaction information, keep your OTP codes and passwords confidential, and use the
          ledger and reminder features lawfully.
        </p>
        <p>
          Shop owners are responsible for verifying submitted payment proofs and managing staff
          permissions. Customers may confirm or dispute entries from their isolated portal.
        </p>
      </div>
    </main>
  );
}
