import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function CookieNoticePage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">{branding.name} — Cookie Notice</h1>
        <Link href="/" className="text-sm font-semibold text-[var(--ink-900)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] p-6 space-y-4 text-xs leading-relaxed text-[var(--ink-700)]">
        <div className="text-[10px] font-mono uppercase text-[var(--ink-500)]">
          TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING
        </div>
        <p>
          KKGS Khata employs only essential first-party cookies necessary for authentication, device
          security, and session integrity:
        </p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li><strong>authjs.session-token:</strong> Encrypted JWT maintaining your authenticated session.</li>
          <li><strong>kkgs_td:</strong> Cryptographic token verifying trusted hardware devices to protect against credential replay.</li>
          <li><strong>kkgs_theme & kkgs_lang:</strong> User interface preferences for theme and Urdu/English language rendering.</li>
        </ul>
        <p>
          No third-party advertising, analytics, or behavioral tracking cookies are used.
        </p>
      </div>
    </main>
  );
}
