import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getFullReportsAction } from "@/app/actions/reports";
import { ReportsClient } from "./ReportsClient";

export const metadata = {
  title: "Reports & Analytics | KKGS Khata",
  description: "Comprehensive financial reports, sales analytics, debt ageing, and cash flow forecasts.",
};

export default async function OwnerReportsPage() {
  await requireRole(["OWNER", "MANAGER"]);
  const [prefs, reportsData] = await Promise.all([
    getServerUiPrefs(),
    getFullReportsAction("30_DAYS"),
  ]);

  return (
    <ReportsClient
      initialData={reportsData}
      lang={prefs.lang}
    />
  );
}
