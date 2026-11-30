import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { OwnerShell } from "@/components/shell/OwnerShell";

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT", "DELIVERY"]);
  const [branding, prefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <OwnerShell
      branding={branding}
      dict={dict}
      lang={prefs.lang}
      urduFont={prefs.urduFont}
      theme={prefs.theme}
      user={{
        name: ctx.user.name,
        email: ctx.user.email,
        role: ctx.user.role,
      }}
    >
      {children}
    </OwnerShell>
  );
}
