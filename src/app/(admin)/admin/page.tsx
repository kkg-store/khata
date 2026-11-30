import { requireRole } from "@/lib/auth/guards";
import { getAdminDashboardStatsAction } from "@/app/actions/admin";
import { AdminOverviewClient } from "@/features/admin/overview/AdminOverviewClient";

export const metadata = {
  title: "Platform Overview | KKGS Khata Super Admin",
  description: "Platform metrics, telemetry, and health overview.",
};

export default async function AdminOverviewPage() {
  await requireRole(["SUPER_ADMIN"]);
  const data = await getAdminDashboardStatsAction();

  return <AdminOverviewClient data={data} />;
}
