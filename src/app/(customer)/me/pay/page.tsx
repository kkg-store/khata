import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerPaymentData } from "@/features/customer/server/queries";
import { CustomerPayView } from "@/features/customer/views/CustomerPayView";

export const dynamic = "force-dynamic";

export default async function CustomerPayPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerPaymentData(),
    getServerUiPrefs(),
  ]);

  return <CustomerPayView data={data} lang={prefs.lang} />;
}
