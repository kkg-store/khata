import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getShopReceiptsAction } from "@/app/actions/receipts";
import { ReceiptsClient } from "./ReceiptsClient";

export const metadata = {
  title: "Receipts Ledger | KKGS Khata",
  description: "Digital receipts ledger, delivery logs, thermal slips, and automated resending.",
};

export default async function OwnerReceiptsPage() {
  await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const [prefs, receiptsData] = await Promise.all([
    getServerUiPrefs(),
    getShopReceiptsAction(),
  ]);

  return (
    <ReceiptsClient
      receipts={receiptsData.receipts}
      totalCount={receiptsData.totalCount}
      failedCount={receiptsData.failedCount}
      initialSettings={receiptsData.settings}
      shopBranding={receiptsData.shopBranding}
      lang={prefs.lang}
    />
  );
}
