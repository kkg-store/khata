import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerHelpData } from "@/features/customer/server/queries";
import { CustomerHelpView } from "@/features/customer/views/CustomerHelpView";

export const dynamic = "force-dynamic";

export default async function CustomerHelpPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerHelpData(),
    getServerUiPrefs(),
  ]);

  return <CustomerHelpView data={data} lang={prefs.lang} />;
}
