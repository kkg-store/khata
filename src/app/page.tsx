import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getPartiesAction } from "@/app/actions/parties";
import { getTransactionsAction } from "@/app/actions/ledger";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function ShopHomePage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const [branding, prefs, partiesData, txData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getPartiesAction(),
    getTransactionsAction({ limit: 6 }),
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
      activePath="/"
    >
      <DashboardClient
        branding={branding}
        partiesData={partiesData}
        txData={txData}
      />
    </AppShell>
  );
}
