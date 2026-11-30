import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerSettingsData } from "@/features/customer/server/queries";
import { CustomerSettingsView } from "@/features/customer/views/CustomerSettingsView";

export const dynamic = "force-dynamic";

export default async function CustomerSettingsPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerSettingsData(),
    getServerUiPrefs(),
  ]);

  return <CustomerSettingsView data={data} lang={prefs.lang} />;
}
