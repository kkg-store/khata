import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { requireCurrentShop } from "@/lib/ledger/context";
import { prisma } from "@/lib/db/prisma";
import { getRemindersFullDashboardAction } from "@/app/actions/reminders";
import { RemindersClient } from "./RemindersClient";

export const metadata = {
  title: "Reminders & Recovery | KKGS Khata",
  description: "Automated WhatsApp reminders, 4-stage escalations, installment plans, and prayer protection.",
};

export default async function OwnerRemindersPage() {
  await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const { shop } = await requireCurrentShop();

  const [prefs, remindersData, parties, wallets] = await Promise.all([
    getServerUiPrefs(),
    getRemindersFullDashboardAction(),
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

  return (
    <RemindersClient
      data={remindersData}
      parties={parties}
      wallets={wallets}
      lang={prefs.lang}
    />
  );
}
