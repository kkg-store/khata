import { requireRole } from "@/lib/auth/guards";
import { getCashbookSummary } from "@/server/queries/cashbook";
import { CashbookPageView } from "@/components/features/cashbook/CashbookPageView";

export default async function OwnerCashbookPage({
  searchParams,
}: {
  searchParams?: Promise<{ date?: string }>;
}) {
  await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const params = await searchParams;
  const targetDateStr = params?.date || new Date().toISOString().split("T")[0];

  const summary = await getCashbookSummary(targetDateStr);

  return (
    <CashbookPageView
      summary={summary}
      selectedDate={targetDateStr}
    />
  );
}
