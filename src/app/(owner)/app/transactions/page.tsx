import { requireRole } from "@/lib/auth/guards";
import { getTransactions } from "@/server/queries/khata";
import { TransactionsPageView } from "@/components/features/transactions/TransactionsPageView";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams?: Promise<{ partyId?: string; type?: string; startDate?: string; endDate?: string }>;
}) {
  await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const params = await searchParams;

  const data = await getTransactions({
    partyId: params?.partyId,
    type: params?.type as any,
    startDate: params?.startDate,
    endDate: params?.endDate,
    limit: 100,
  });

  return (
    <TransactionsPageView
      initialTransactions={data.transactions}
      totalCount={data.totalCount}
    />
  );
}
