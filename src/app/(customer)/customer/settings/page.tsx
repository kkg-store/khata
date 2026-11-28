import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { requireCustomerContext } from "@/lib/auth/customer-guard";
import { redirect } from "next/navigation";
import { CustomerSettingsClient } from "./CustomerSettingsClient";

export default async function CustomerSettingsPage() {
  const ctx = await requireRole(["CUSTOMER"]);
  const customerCtx = await requireCustomerContext();

  if (customerCtx.unlinked || !customerCtx.activeParty) {
    redirect("/customer");
  }

  const [branding, prefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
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
      <CustomerSettingsClient
        party={{
          id: customerCtx.activeParty.id,
          khataNumber: customerCtx.activeParty.khataNumber,
          whatsappConsent: customerCtx.activeParty.whatsappConsent,
          smsConsent: customerCtx.activeParty.smsConsent,
        }}
      />
    </AppShell>
  );
}
