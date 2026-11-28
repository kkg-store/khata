import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { requireCurrentShop } from "@/lib/ledger/context";
import { getNextKhataNumber } from "@/lib/ledger/khata-number";
import { prisma } from "@/lib/db/prisma";
import { NewPartyForm } from "./NewPartyForm";

export default async function NewPartyPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const { shop } = await requireCurrentShop();

  const [branding, prefs, suggestedKhata, tags] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getNextKhataNumber(shop.id),
    prisma.partyTag.findMany({
      where: { shopId: shop.id },
      orderBy: { name: "asc" },
    }),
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
      <NewPartyForm
        suggestedKhataNumber={suggestedKhata}
        tags={tags.map((t) => ({ id: t.id, name: t.name, color: t.color }))}
      />
    </AppShell>
  );
}
