import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getCustomerOverviewAction } from "@/app/actions/customer";
import { CustomerClient } from "./CustomerClient";

export default async function CustomerPortalHome({
  searchParams,
}: {
  searchParams?: Promise<{ partyId?: string }>;
}) {
  const ctx = await requireRole(["CUSTOMER"]);
  const params = await searchParams;

  const [branding, prefs, customerData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getCustomerOverviewAction(params?.partyId),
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
      activePath="/customer"
    >
      <CustomerClient data={customerData} />
    </AppShell>
  );
}
