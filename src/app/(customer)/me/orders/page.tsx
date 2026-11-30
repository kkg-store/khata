import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerOrdersData } from "@/features/customer/server/queries";
import { CustomerOrdersView } from "@/features/customer/views/CustomerOrdersView";

export const dynamic = "force-dynamic";

export default async function CustomerOrdersPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerOrdersData(),
    getServerUiPrefs(),
  ]);

  return <CustomerOrdersView data={data} lang={prefs.lang} />;
}
