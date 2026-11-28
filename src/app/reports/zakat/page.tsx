import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getZakatReportAction } from "@/app/actions/reports";
import { ZakatClient } from "./ZakatClient";

export default async function ZakatReportPage() {
  const ctx = await requireRole(["OWNER", "MANAGER"]);
  const [branding, prefs, zakatData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getZakatReportAction(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <AppShell
      branding={branding}
      dict={dict}
      lang={prefs.lang}
      urduFont={prefs.urduFont}
      theme={prefs.theme}
      user={{ name: ctx.user.name, email: ctx.user.email, role: ctx.user.role }}
      activePath="/reports"
    >
      <ZakatClient zakat={zakatData} />
    </AppShell>
  );
}
