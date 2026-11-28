import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import {
  getAdminDashboardStatsAction,
  getAdminShopsAction,
  getAdminSubscriptionsAction,
  getAdminFeatureFlagsAction,
  getSystemHealthAction,
} from "@/app/actions/admin";
import { AdminDashboardClient } from "./AdminDashboardClient";

export const metadata = {
  title: "Super Admin Platform | KKGS Khata",
};

export default async function SuperAdminHome() {
  const ctx = await requireRole(["SUPER_ADMIN"]);
  const [branding, prefs, stats, shops, subscriptions, flags, health] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getAdminDashboardStatsAction(),
    getAdminShopsAction(),
    getAdminSubscriptionsAction(),
    getAdminFeatureFlagsAction(),
    getSystemHealthAction(),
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
      activePath="/admin"
    >
      <AdminDashboardClient
        stats={stats}
        initialShops={shops}
        initialSubscriptions={subscriptions}
        initialFlags={flags}
        health={health}
      />
    </AppShell>
  );
}
