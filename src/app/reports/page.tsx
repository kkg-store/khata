import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getDashboardAnalyticsAction } from "@/app/actions/reports";
import { ReportsClient } from "./ReportsClient";

export default async function ReportsPage() {
  const ctx = await requireRole(["OWNER", "MANAGER"]);
  const [branding, prefs, analytics] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getDashboardAnalyticsAction(),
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
      <ReportsClient analytics={analytics} />
    </AppShell>
  );
}
