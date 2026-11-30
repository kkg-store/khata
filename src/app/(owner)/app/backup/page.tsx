import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBackupOverviewAction } from "@/app/actions/backup";
import { BackupClient } from "./BackupClient";

export const metadata = {
  title: "Secure Encrypted Backup & Restore | KKGS Khata",
  description: "Military-grade AES-256 encrypted backups, manual downloads, Google Drive cloud sync, and verified restore.",
};

export default async function OwnerBackupPage() {
  await requireRole(["OWNER"]);
  const [prefs, overview] = await Promise.all([
    getServerUiPrefs(),
    getBackupOverviewAction(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <BackupClient
      initialOverview={overview}
      lang={prefs.lang}
      dict={dict}
    />
  );
}
