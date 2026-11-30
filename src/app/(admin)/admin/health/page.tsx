import { requireRole } from "@/lib/auth/guards";
import { getSystemHealthAction } from "@/app/actions/admin";
import { AdminHealthClient } from "@/features/admin/health/AdminHealthClient";

export const metadata = {
  title: "System Health & Infrastructure | KKGS Khata Super Admin",
  description: "Monitor database query latency, cron scheduler status, and system memory.",
};

export default async function AdminHealthPage() {
  await requireRole(["SUPER_ADMIN"]);
  const health = await getSystemHealthAction();

  return <AdminHealthClient initialHealth={health} />;
}
