import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getShopSettingsAction } from "@/app/actions/shop";
import { ShopSettingsClient } from "./ShopSettingsClient";

export default async function ShopSettingsPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const [branding, prefs, shopData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getShopSettingsAction(),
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
      activePath="/settings/shop"
    >
      <ShopSettingsClient
        settings={shopData.settings}
        wallets={shopData.wallets}
        tags={shopData.tags}
        isOwner={shopData.isOwner}
      />
    </AppShell>
  );
}
