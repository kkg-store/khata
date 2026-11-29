import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function AccessibilityPage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">{branding.name} — Accessibility Statement</h1>
        <Link href="/" className="text-sm font-semibold text-[var(--ink-900)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] p-6 space-y-4 text-xs leading-relaxed text-[var(--ink-700)]">
        <p>
          {branding.fullName} is committed to digital accessibility in accordance with WCAG 2.2 AA standards:
        </p>
        <ul className="list-disc ps-5 space-y-1.5">
          <li><strong>High Contrast & Paper Ledger Palette:</strong> All text and UI elements meet minimum 4.5:1 body contrast and 3:1 large text ratios.</li>
          <li><strong>Keyboard & Screen Reader Support:</strong> Full logical tab sequencing, aria-live status alerts for verification codes, and explicit label associations.</li>
          <li><strong>Reduced Motion Options:</strong> Full support for prefers-reduced-motion media query and a manual &quot;Reduce animations&quot; toggle in user preferences.</li>
          <li><strong>RTL & Urdu Typography:</strong> Proper Nastaliq line heights and mirrored transitions for right-to-left layout reading.</li>
          <li><strong>Touch Target Sizes:</strong> All interactive buttons and mobile navigation tabs feature minimum 44px to 48px tap targets.</li>
        </ul>
      </div>
    </main>
  );
}
