import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getSecurityOverviewAction } from "@/app/actions/security";
import { SecurityClient } from "./SecurityClient";

export const metadata = {
  title: "Security & Devices | KKGS Khata",
  description: "Password updates, two-factor authenticator setup, active device sessions, and app lock PIN.",
};

export default async function OwnerSecurityPage() {
  await requireRole(["OWNER", "MANAGER"]);
  const [prefs, overview] = await Promise.all([
    getServerUiPrefs(),
    getSecurityOverviewAction(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <SecurityClient
      initialOverview={overview}
      lang={prefs.lang}
      dict={dict}
    />
  );
}
