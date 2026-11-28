import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getCashbookOverviewAction } from "@/app/actions/cashbook";
import { DayEndClosingClient } from "./DayEndClosingClient";

export default async function DayEndClosingPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const [branding, prefs, overview] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getCashbookOverviewAction(),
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
      activePath="/cashbook"
    >
      <DayEndClosingClient wallets={overview.wallets} />
    </AppShell>
  );
}
