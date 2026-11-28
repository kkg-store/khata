import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getPartiesAction } from "@/app/actions/parties";
import { MergeClient } from "./MergeClient";

export default async function MergePartiesPage() {
  const ctx = await requireRole(["OWNER", "MANAGER"]);
  const [branding, prefs, partiesData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getPartiesAction({ isArchived: false }),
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
      activePath="/parties"
    >
      <MergeClient parties={partiesData.parties} />
    </AppShell>
  );
}
