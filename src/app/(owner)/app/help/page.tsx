import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { HelpClient } from "./HelpClient";

export const metadata = {
  title: "Help & Support Center | KKGS Khata",
  description: "User guides, video tutorials, keyboard shortcuts cheatsheet, and 24/7 shopkeeper support.",
};

export default async function OwnerHelpPage() {
  await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT", "DELIVERY"]);
  const prefs = await getServerUiPrefs();
  const dict = getDictionary(prefs.lang);

  return <HelpClient lang={prefs.lang} dict={dict} />;
}
