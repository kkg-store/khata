import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { requireCustomerContext } from "@/lib/auth/customer-guard";
import { prisma } from "@/lib/db/prisma";
import { formatPaisa } from "@/lib/money";
import { CustomerStatementClient } from "./CustomerStatementClient";
import { redirect } from "next/navigation";

export default async function CustomerStatementPage() {
  const ctx = await requireRole(["CUSTOMER"]);
  const customerCtx = await requireCustomerContext();

  if (customerCtx.unlinked || !customerCtx.activeParty || !customerCtx.shop) {
    redirect("/customer");
  }

  const { activeParty, shop } = customerCtx;

  const [branding, prefs, transactions] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    prisma.transaction.findMany({
      where: {
        shopId: shop.id,
        partyId: activeParty.id,
        deletedAt: null,
      },
      orderBy: { transactionDate: "asc" },
      take: 200,
    }),
  ]);
  const dict = getDictionary(prefs.lang);

  const balance = activeParty.balancePaisa;
  const absBalance = balance < 0n ? -balance : balance;

  const statementData = {
    shop: {
      name: shop.settings?.name ?? "KKGS",
      fullName: shop.settings?.fullName ?? "Kamran Karyana General Store",
      phone: shop.settings?.phone ?? "+92-300-0000000",
      tagline: shop.settings?.tagline ?? "آپ کا اپنا بااعتماد کریانہ اسٹور",
    },
    party: {
      khataNumber: activeParty.khataNumber,
      name: activeParty.name,
      urduName: activeParty.urduName,
      phone: activeParty.phone,
      balanceFormatted: formatPaisa(absBalance),
      isOwed: balance > 0n,
      isAdvance: balance < 0n,
    },
    transactions: transactions.map((t) => {
      const isDebit = t.type === "UDHAAR_GIVEN";
      return {
        id: t.id,
        date: new Date(t.transactionDate).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        type: isDebit ? "ادھار خریدا" : "رقم جمع کروائی",
        itemNote: t.itemNote,
        amountFormatted: formatPaisa(t.amountPaisa),
        runningBalanceFormatted: formatPaisa(t.runningBalancePaisa),
        isDebit,
      };
    }),
  };

  return (
    <AppShell
      branding={branding}
      dict={dict}
      lang={prefs.lang}
      urduFont={prefs.urduFont}
      theme={prefs.theme}
      user={{ name: ctx.user.name, email: ctx.user.email, role: ctx.user.role }}
      activePath="/customer"
    >
      <CustomerStatementClient data={statementData} />
    </AppShell>
  );
}
