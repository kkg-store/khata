import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { TopControls } from "@/components/layout/TopControls";
import { BackgroundShader } from "@/components/canvas/BackgroundShader";
import { BookOpen, Calculator, ShieldCheck } from "lucide-react";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const [branding, prefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <div className="relative min-h-[100dvh] flex flex-col bg-[var(--cream-100)] text-[var(--slate-800)] selection:bg-[var(--sky-200)] selection:text-[var(--blue-800)]">
      <BackgroundShader />

      {/* Header bar */}
      <header className="w-full border-b border-[var(--sky-200)] bg-[var(--cream-50)]/85 backdrop-blur-md z-10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <Link href="/login" className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/kkgs-monogram.svg"
              alt={branding.name}
              className="h-10 w-10 rounded-xl border border-[var(--sky-200)] object-cover shadow-sm"
            />
            <div>
              <div className="font-serif font-bold text-base leading-tight text-[var(--slate-900)]">
                {branding.name} Khata
              </div>
              <div className="text-xs text-[var(--slate-500)]">{branding.fullName}</div>
            </div>
          </Link>
          <TopControls lang={prefs.lang} urduFont={prefs.urduFont} />
        </div>
      </header>

      {/* Split Screen Container */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto p-4 sm:p-6 lg:p-8 flex items-center justify-center z-10">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Brand Story (Left Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-6 pe-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--sky-200)] bg-[var(--sky-100)] text-xs font-semibold text-[var(--blue-700)] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[var(--blue-600)] animate-pulse" />
              <span>Digital Paper Ledger System</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-3xl xl:text-4xl font-bold tracking-tight text-[var(--slate-900)] leading-tight">
                Kamran Karyana General Store
              </h1>
              <p className="text-sm text-[var(--slate-800)] leading-relaxed">
                A warm, airy, paper-ledger experience for merchant udhaar accounts, counter billing, daily cashbook, and customer trust.
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)]/90 backdrop-blur shadow-sm">
                <BookOpen className="h-5 w-5 text-[var(--green-700)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-[var(--slate-900)]">Paisa-Accurate Udhaar Ledger</div>
                  <div className="text-[var(--slate-500)]">Zero floating-point rounding. Every transaction is mathematically verified.</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)]/90 backdrop-blur shadow-sm">
                <Calculator className="h-5 w-5 text-[var(--blue-600)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-[var(--slate-900)]">Counter POS & Barcode Scanner</div>
                  <div className="text-[var(--slate-500)]">Rapid barcode checkout with auto-receipt and thermal printer support.</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)]/90 backdrop-blur shadow-sm">
                <ShieldCheck className="h-5 w-5 text-[var(--blue-600)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-[var(--slate-900)]">Trusted Device & Tamper-Evident Auditing</div>
                  <div className="text-[var(--slate-500)]">Hardware cookies, multi-factor protection, and cryptographic ledger integrity.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Card (Right Column - Max 440px Width) */}
          <div className="w-full lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[440px] ledger-card p-6 sm:p-8 backdrop-blur-md shadow-xl border border-[var(--sky-200)] bg-[var(--cream-50)]">
              {children}
            </div>
          </div>
        </div>
      </main>

      {/* Footer bar */}
      <footer className="py-4 px-4 text-center text-xs text-[var(--slate-500)] border-t border-[var(--sky-200)] bg-[var(--cream-50)]/85 backdrop-blur-md z-10">
        <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-1">
          <span>{branding.fullName}</span>
          <span>•</span>
          <Link href="/privacy" className="hover:text-[var(--blue-700)] underline">
            {dict.privacyPolicy}
          </Link>
          <span>•</span>
          <Link href="/terms" className="hover:text-[var(--blue-700)] underline">
            {dict.termsOfService}
          </Link>
          <span>•</span>
          <Link href="/cookies" className="hover:text-[var(--blue-700)] underline">
            Cookie Notice
          </Link>
        </div>
      </footer>
    </div>
  );
}
