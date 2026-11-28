import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { requireCurrentShop } from "@/lib/ledger/context";
import { prisma } from "@/lib/db/prisma";
import { formatPaisa } from "@/lib/money";
import { WalletTransfersClient } from "./WalletTransfersClient";

export default async function WalletTransfersPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const { shop } = await requireCurrentShop();

  const [branding, prefs, wallets, recentTransfers] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    prisma.walletAccount.findMany({
      where: { shopId: shop.id, isActive: true },
      orderBy: { isDefault: "desc" },
    }),
    prisma.accountTransfer.findMany({
      where: { shopId: shop.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        fromAccount: { select: { name: true } },
        toAccount: { select: { name: true } },
        createdBy: { select: { name: true } },
      },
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
      activePath="/cashbook"
    >
      <WalletTransfersClient
        wallets={wallets.map((w) => ({
          id: w.id,
          name: w.name,
          type: w.type,
          balanceFormatted: formatPaisa(w.balancePaisa),
        }))}
        recentTransfers={recentTransfers.map((t) => ({
          id: t.id,
          fromName: t.fromAccount.name,
          toName: t.toAccount.name,
          amountFormatted: formatPaisa(t.amountPaisa),
          note: t.note,
          createdByName: t.createdBy.name ?? "Staff",
          createdAt: t.createdAt.toISOString(),
        }))}
      />
    </AppShell>
  );
}
