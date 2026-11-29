import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentShopForUser } from "@/lib/ledger/context";
import { getDashboardData } from "@/lib/ledger/dashboard-selector";
import { HomeDashboardClient } from "@/components/dashboard/HomeDashboardClient";

export default async function ShopHomePage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const [branding, prefs, shop] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getCurrentShopForUser(ctx.user.id),
  ]);

  const dashboardData = await getDashboardData(shop.id, ctx.user.name || "Merchant");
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
      <HomeDashboardClient data={dashboardData} />
    </AppShell>
  );
}
