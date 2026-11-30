import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerCatalogData } from "@/features/customer/server/queries";
import { CustomerShopView } from "@/features/customer/views/CustomerShopView";

export const dynamic = "force-dynamic";

export default async function CustomerShopPage() {
  const [data, prefs] = await Promise.all([
    fetchCustomerCatalogData(),
    getServerUiPrefs(),
  ]);

  return <CustomerShopView data={data} lang={prefs.lang} />;
}
