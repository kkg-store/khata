import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { CustomerShell } from "@/components/shell/CustomerShell";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole(["CUSTOMER"]);
  const [branding, prefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
  ]);

  return (
    <CustomerShell
      branding={branding}
      lang={prefs.lang}
      urduFont={prefs.urduFont}
      user={{
        name: ctx.user.name,
        email: ctx.user.email,
        phone: ctx.user.phone,
      }}
    >
      {children}
    </CustomerShell>
  );
}
