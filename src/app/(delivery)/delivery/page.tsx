import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getDeliveryPortalOrdersAction } from "@/app/actions/orders";
import { DeliveryClient } from "./DeliveryClient";

export default async function DeliveryPortalHome() {
  const ctx = await requireRole(["DELIVERY", "OWNER", "STAFF"]);
  const [branding, prefs, orders] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getDeliveryPortalOrdersAction(),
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
      activePath="/delivery"
    >
      <DeliveryClient orders={orders} />
    </AppShell>
  );
}
