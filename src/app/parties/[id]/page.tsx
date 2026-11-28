import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getPartyDetailAction } from "@/app/actions/parties";
import { prisma } from "@/lib/db/prisma";
import { PartyDetailClient } from "./PartyDetailClient";

export default async function PartyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);

  let partyDetailData;
  try {
    partyDetailData = await getPartyDetailAction(id);
  } catch {
    notFound();
  }

  const [branding, prefs, wallets] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    prisma.walletAccount.findMany({
      where: { shopId: partyDetailData.party.shopId, isActive: true },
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
      activePath="/parties"
    >
      <PartyDetailClient
        party={partyDetailData.party as unknown as Parameters<typeof PartyDetailClient>[0]["party"]}
        initialTransactions={partyDetailData.transactions as unknown as Parameters<typeof PartyDetailClient>[0]["initialTransactions"]}
        wallets={wallets.map((w) => ({ id: w.id, name: w.name, type: w.type }))}
      />
    </AppShell>
  );
}
