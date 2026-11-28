import { redirect } from "next/navigation";
import { getAuthenticatedSessionOrNull } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { VerifyOtpForm } from "@/components/auth/VerifyOtpForm";

export default async function VerifyOtpPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const ctx = await getAuthenticatedSessionOrNull();
  if (!ctx) redirect("/login");

  const [prefs, resolvedParams] = await Promise.all([
    getServerUiPrefs(),
    searchParams,
  ]);
  const dict = getDictionary(prefs.lang);
  const purpose =
    resolvedParams.mode === "device" && ctx.dbUser.emailVerified
      ? "NEW_DEVICE_LOGIN"
      : "SIGNUP_VERIFY";

  return (
    <VerifyOtpForm
      dict={dict}
      email={ctx.dbUser.email}
      purpose={purpose}
      initialKhataNumber={ctx.dbUser.pendingKhataNumber ?? ""}
    />
  );
}
