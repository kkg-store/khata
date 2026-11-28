import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getShopOrdersAction } from "@/app/actions/orders";
import { OrdersClient } from "./OrdersClient";

export default async function OrdersPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const [branding, prefs, orders] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getShopOrdersAction(),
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
      activePath="/orders"
    >
      <OrdersClient orders={orders} />
    </AppShell>
  );
}
