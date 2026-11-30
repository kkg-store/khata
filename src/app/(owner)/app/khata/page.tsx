import { requireRole } from "@/lib/auth/guards";
import { getKhataList, getCustomerProfile, getCustomerLedger } from "@/server/queries/khata";
import { KhataSplitView } from "@/components/features/khata/KhataSplitView";

export default async function KhataListPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string; filter?: string; tagId?: string }>;
}) {
  await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const params = await searchParams;

  const { customers, totalCount } = await getKhataList({
    query: params?.query,
    filter: (params?.filter as any) || "ALL",
    tagId: params?.tagId,
    limit: 50,
  });

  let selectedDetail = null;
  let selectedEntries: any[] = [];

  if (customers.length > 0) {
    const firstId = customers[0].id;
    try {
      const [detail, ledgerData] = await Promise.all([
        getCustomerProfile(firstId),
        getCustomerLedger(firstId, { limit: 30 }),
      ]);
      selectedDetail = detail;
      selectedEntries = ledgerData.entries;
    } catch (e) {
      // ignore
    }
  }

  return (
    <KhataSplitView
      initialCustomers={customers}
      selectedCustomerDetail={selectedDetail}
      selectedCustomerEntries={selectedEntries}
      totalCount={totalCount}
    />
  );
}
