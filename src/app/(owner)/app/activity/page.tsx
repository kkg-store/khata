import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getActivityTimelineAction } from "@/app/actions/activity";
import { ActivityClient } from "./ActivityClient";

export const metadata = {
  title: "Activity & Undo | KKGS Khata",
  description: "Tamper-evident audit timeline of store events with 1-click undo for reversible operations and audit log export.",
};

export default async function OwnerActivityPage() {
  await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const [prefs, data] = await Promise.all([
    getServerUiPrefs(),
    getActivityTimelineAction({ limit: 50 }),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <ActivityClient
      initialLogs={data.logs}
      actors={data.actors}
      hashChainVerified={data.hashChainVerified}
      lang={prefs.lang}
      dict={dict}
    />
  );
}
