import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerHomeData } from "@/features/customer/server/queries";
import { CustomerHomeView } from "@/features/customer/views/CustomerHomeView";

export const dynamic = "force-dynamic";

export default async function CustomerHomePage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerHomeData(),
    getServerUiPrefs(),
  ]);

  return <CustomerHomeView data={data} lang={prefs.lang} />;
}
