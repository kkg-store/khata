import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getAuthenticatedSessionOrNull } from "@/lib/auth/guards";
import { getStoreCatalogAction } from "@/app/actions/orders";
import { StoreClient } from "./StoreClient";

export default async function StorePage() {
  const sessionCtx = await getAuthenticatedSessionOrNull();
  const [branding, prefs, catalog] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getStoreCatalogAction(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <AppShell
      branding={branding}
      dict={dict}
      lang={prefs.lang}
      urduFont={prefs.urduFont}
      theme={prefs.theme}
      user={{
        name: sessionCtx?.session.user.name ?? null,
        email: sessionCtx?.session.user.email ?? "guest@kkgs.store",
        role: sessionCtx?.session.user.role ?? "CUSTOMER",
      }}
      activePath="/store"
    >
      <StoreClient catalog={catalog} />
    </AppShell>
  );
}
