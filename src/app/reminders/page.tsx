import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { requireCurrentShop } from "@/lib/ledger/context";
import { prisma } from "@/lib/db/prisma";
import { getRemindersDashboardAction } from "@/app/actions/reminders";
import { RemindersClient } from "./RemindersClient";

export default async function RemindersPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const { shop } = await requireCurrentShop();

  const [branding, prefs, remindersData, parties, wallets] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getRemindersDashboardAction(),
    prisma.party.findMany({
      where: { shopId: shop.id, isArchived: false },
      select: { id: true, name: true, khataNumber: true },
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
      activePath="/reminders"
    >
      <RemindersClient
        data={remindersData}
        parties={parties}
        wallets={wallets}
      />
    </AppShell>
  );
}
