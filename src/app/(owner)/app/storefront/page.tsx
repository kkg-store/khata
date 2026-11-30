import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getStorefrontSettingsAction } from "@/app/actions/storefront";
import { StorefrontClient } from "./StorefrontClient";

export const metadata = {
  title: "Online Storefront Management | KKGS Khata",
  description: "Configure online store hours, delivery zones, order minimums, bundles, and printable QR poster.",
};

export default async function OwnerStorefrontPage() {
  await requireRole(["OWNER", "MANAGER"]);
  const [prefs, data] = await Promise.all([
    getServerUiPrefs(),
    getStorefrontSettingsAction(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <StorefrontClient
      initialSettings={data.settings}
      shopSlug={data.shopSlug}
      shopName={data.shopName}
      phone={data.phone}
      lang={prefs.lang}
      dict={dict}
    />
  );
}
