import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getAllSettingsAction } from "@/app/actions/shop";
import { SettingsClient } from "./SettingsClient";

export const metadata = {
  title: "Shop & App Settings | KKGS Khata",
  description: "Configure store profile, thermal receipts, reminder policies, language, display density, and payment accounts.",
};

export default async function OwnerSettingsPage() {
  await requireRole(["OWNER", "MANAGER"]);
  const [prefs, data] = await Promise.all([
    getServerUiPrefs(),
    getAllSettingsAction(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <SettingsClient
      initialSettings={data.settings}
      isOwner={data.isOwner}
      lang={prefs.lang}
      dict={dict}
    />
  );
}
