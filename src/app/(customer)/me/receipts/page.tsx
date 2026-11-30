import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerReceiptsData } from "@/features/customer/server/queries";
import { CustomerReceiptsView } from "@/features/customer/views/CustomerReceiptsView";

export const dynamic = "force-dynamic";

export default async function CustomerReceiptsPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerReceiptsData(),
    getServerUiPrefs(),
  ]);

  return <CustomerReceiptsView data={data} lang={prefs.lang} />;
}
