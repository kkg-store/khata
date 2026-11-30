import { redirect } from "next/navigation";
import { getAuthenticatedSessionOrNull } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { prisma } from "@/lib/db/prisma";
import { LinkKhataClient } from "@/components/auth/LinkKhataClient";

export default async function CustomerLinkPage() {
  const ctx = await getAuthenticatedSessionOrNull();
  if (!ctx) redirect("/login");

  const [prefs, pendingRequests] = await Promise.all([
    getServerUiPrefs(),
    prisma.customerLinkRequest.findMany({
      where: { userId: ctx.dbUser.id },
      include: { shop: { include: { settings: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const dict = getDictionary(prefs.lang);

  const formattedRequests = pendingRequests.map((req) => ({
    id: req.id,
    shopName: req.shop.settings?.name || "KKGS Store",
    phone: req.phone,
    khataNumber: req.khataNumber,
    status: req.status,
    createdAt: req.createdAt.toISOString(),
  }));

  return (
    <LinkKhataClient
      dict={dict}
      userPhone={ctx.dbUser.phone || ""}
      pendingRequests={formattedRequests}
    />
  );
}
