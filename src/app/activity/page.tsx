import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getActivityLogsAction } from "@/app/actions/ledger";
import { ActivityClient } from "./ActivityClient";

export default async function ActivityPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const [branding, prefs, logs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getActivityLogsAction(50),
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
      activePath="/activity"
    >
      <ActivityClient initialLogs={logs} />
    </AppShell>
  );
}
