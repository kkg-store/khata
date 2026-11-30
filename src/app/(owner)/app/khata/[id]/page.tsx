import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { getCustomerProfile, getCustomerLedger, getKhataList } from "@/server/queries/khata";
import { KhataSplitView } from "@/components/features/khata/KhataSplitView";
import { CustomerProfileView } from "@/components/features/khata/CustomerProfileView";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const { id } = await params;

  try {
    const [detail, ledgerData, listData] = await Promise.all([
      getCustomerProfile(id),
      getCustomerLedger(id, { limit: 30 }),
      getKhataList({ limit: 50 }),
    ]);

    return (
      <div className="mx-auto max-w-[1400px]">
        {/* On desktop: show full split view with this customer active */}
        <div className="hidden lg:block">
          <KhataSplitView
            initialCustomers={listData.customers}
            selectedCustomerDetail={detail}
            selectedCustomerEntries={ledgerData.entries}
            totalCount={listData.totalCount}
          />
        </div>

        {/* On mobile: show dedicated profile view */}
        <div className="lg:hidden">
          <CustomerProfileView
            party={detail}
            initialEntries={ledgerData.entries}
          />
        </div>
      </div>
    );
  } catch (err) {
    notFound();
  }
}
