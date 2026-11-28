import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { requireCurrentShop } from "@/lib/ledger/context";
import { prisma } from "@/lib/db/prisma";
import { PosClient } from "./PosClient";

export default async function PosPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const { shop } = await requireCurrentShop();

  const [branding, prefs, parties, wallets] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    prisma.party.findMany({
      where: { shopId: shop.id, type: "CUSTOMER", isArchived: false },
      select: { id: true, name: true, urduName: true, khataNumber: true, phone: true },
      orderBy: { name: "asc" },
    }),
    prisma.walletAccount.findMany({
      where: { shopId: shop.id, isActive: true },
      select: { id: true, name: true, type: true },
      orderBy: { isDefault: "desc" },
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
      activePath="/pos"
    >
      <PosClient
        parties={parties}
        wallets={wallets}
        shopBranding={{
          name: branding.name,
          fullName: branding.fullName,
          phone: branding.phone,
          tagline: branding.tagline,
        }}
      />
    </AppShell>
  );
}
