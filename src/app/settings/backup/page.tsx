import { redirect } from "next/navigation";

export default function SettingsBackupRedirectPage() {
  redirect("/app/backup");
}
