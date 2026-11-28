import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getPartyDetailAction } from "@/app/actions/parties";
import { prisma } from "@/lib/db/prisma";
import { EditPartyForm } from "./EditPartyForm";

export default async function EditPartyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF"]);

  let partyDetailData;
  try {
    partyDetailData = await getPartyDetailAction(id);
  } catch {
    notFound();
  }

  const [branding, prefs, tags] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    prisma.partyTag.findMany({
      where: { shopId: partyDetailData.party.shopId },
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
      <EditPartyForm
        party={partyDetailData.party as unknown as Parameters<typeof EditPartyForm>[0]["party"]}
        tags={tags.map((t) => ({ id: t.id, name: t.name, color: t.color }))}
      />
    </AppShell>
  );
}
