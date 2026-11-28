import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getAgeingReportAction } from "@/app/actions/reports";
import { AgeingClient } from "./AgeingClient";

export default async function AgeingReportPage() {
  const ctx = await requireRole(["OWNER", "MANAGER"]);
  const [branding, prefs, ageingData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getAgeingReportAction(),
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
      <AgeingClient data={ageingData} />
    </AppShell>
  );
}
