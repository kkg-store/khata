import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage() {
  const [branding, prefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
  ]);
  const dict = getDictionary(prefs.lang);
  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
  );

  return (
    <LoginForm
      dict={dict}
      fullName={branding.fullName}
      googleEnabled={googleEnabled}
    />
  );
}
