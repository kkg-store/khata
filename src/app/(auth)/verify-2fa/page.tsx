import { redirect } from "next/navigation";
import { getAuthenticatedSessionOrNull } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { Verify2faForm } from "@/components/auth/Verify2faForm";

export default async function Verify2faPage() {
  const ctx = await getAuthenticatedSessionOrNull();
  if (!ctx) redirect("/login");

  const prefs = await getServerUiPrefs();
  const dict = getDictionary(prefs.lang);

  return <Verify2faForm dict={dict} />;
}
