import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerNotificationsData } from "@/features/customer/server/queries";
import { CustomerNotificationsView } from "@/features/customer/views/CustomerNotificationsView";

export const dynamic = "force-dynamic";

export default async function CustomerNotificationsPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerNotificationsData(),
    getServerUiPrefs(),
  ]);

  return <CustomerNotificationsView data={data} lang={prefs.lang} />;
}
