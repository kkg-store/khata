import { getServerUiPrefs } from "@/lib/i18n/server";
import { fetchCustomerStatementData } from "@/features/customer/server/queries";
import { CustomerStatementsView } from "@/features/customer/views/CustomerStatementsView";

export const dynamic = "force-dynamic";

export default async function CustomerStatementsPage({
  searchParams,
}: {
  searchParams?: Promise<{ range?: string }>;
}) {
  const params = await searchParams;
  const [data, prefs] = await Promise.all([
    fetchCustomerStatementData(params?.range || "THIS_MONTH"),
    getServerUiPrefs(),
  ]);

  return <CustomerStatementsView initialData={data} lang={prefs.lang} />;
}
