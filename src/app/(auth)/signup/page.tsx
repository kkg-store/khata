import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SignupForm } from "@/components/auth/SignupForm";

export default async function SignupPage() {
  const [branding, prefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
  ]);
  const dict = getDictionary(prefs.lang);
  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
  );

  return (
    <SignupForm
      dict={dict}
      fullName={branding.fullName}
      googleEnabled={googleEnabled}
    />
  );
}
