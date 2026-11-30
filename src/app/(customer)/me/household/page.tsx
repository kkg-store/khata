import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerHouseholdData } from "@/features/customer/server/queries";
import { CustomerHouseholdView } from "@/features/customer/views/CustomerHouseholdView";

export const dynamic = "force-dynamic";

export default async function CustomerHouseholdPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerHouseholdData(),
    getServerUiPrefs(),
  ]);

  return <CustomerHouseholdView data={data} lang={prefs.lang} />;
}
