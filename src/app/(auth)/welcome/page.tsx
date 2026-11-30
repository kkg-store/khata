import { redirect } from "next/navigation";
import { getAuthenticatedSessionOrNull } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { prisma } from "@/lib/db/prisma";
import { OwnerWelcomeClient } from "@/components/auth/OwnerWelcomeClient";

export default async function OwnerWelcomePage() {
  const ctx = await getAuthenticatedSessionOrNull();
  if (!ctx) redirect("/login");

  const [prefs, existingShop] = await Promise.all([
    getServerUiPrefs(),
    prisma.shop.findFirst({
      where: { ownerId: ctx.dbUser.id },
      include: { settings: true },
    }),
  ]);

  const dict = getDictionary(prefs.lang);

  return (
    <OwnerWelcomeClient
      dict={dict}
      userName={ctx.dbUser.name || ""}
      userPhone={ctx.dbUser.phone || ""}
      initialData={{
        shopName: existingShop?.settings?.name || "KKGS Store",
        fullName: existingShop?.settings?.fullName || "Kamran Karyana General Store",
        phone: existingShop?.settings?.phone || ctx.dbUser.phone || "",
        address: existingShop?.settings?.address || "Circular Road, Daska",
        tagline: existingShop?.settings?.tagline || "Aap ka bharosa, hamari pehchan",
        logoUrl: existingShop?.settings?.logoUrl || "",
      }}
    />
  );
}
