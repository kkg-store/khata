import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerLedgerData } from "@/features/customer/server/queries";
import { CustomerLedgerView } from "@/features/customer/views/CustomerLedgerView";

export const dynamic = "force-dynamic";

export default async function CustomerLedgerPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerLedgerData(),
    getServerUiPrefs(),
  ]);

  return <CustomerLedgerView data={data} lang={prefs.lang} />;
}
