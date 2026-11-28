import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { TopControls } from "@/components/layout/TopControls";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const [branding, prefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <div className="min-h-screen flex flex-col bg-muted/40">
      <header className="w-full border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link href="/login" className="flex items-center gap-3">
            <img
              src={branding.logoUrl || "/icons/kkgs-logo.svg"}
              alt={branding.name}
              className="h-10 w-10 rounded-xl border border-border object-cover"
            />
            <div>
              <div className="font-bold text-base leading-tight text-foreground">
                {branding.name} Khata
              </div>
              <div className="text-xs text-muted-foreground">{branding.fullName}</div>
            </div>
          </Link>
          <TopControls lang={prefs.lang} urduFont={prefs.urduFont} theme={prefs.theme} />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-sm p-6 sm:p-8">
          {children}
        </div>
      </main>

      <footer className="py-4 px-4 text-center text-xs text-muted-foreground">
        <span>{branding.fullName}</span>
        <span className="mx-2">•</span>
        <Link href="/privacy" className="underline hover:text-foreground">
          {dict.privacyPolicy}
        </Link>
        <span className="mx-2">•</span>
        <Link href="/terms" className="underline hover:text-foreground">
          {dict.termsOfService}
        </Link>
      </footer>
    </div>
  );
}
