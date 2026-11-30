import { requireRole } from "@/lib/auth/guards";
import { getAdminAuditLogsAction } from "@/app/actions/admin";
import { AdminAuditClient } from "@/features/admin/audit/AdminAuditClient";

export const metadata = {
  title: "Admin Audit Trail & Hash Ledger | KKGS Khata Super Admin",
  description: "Tamper-evident administrative audit log with SHA-256 cryptographic verification.",
};

export default async function AdminAuditPage() {
  await requireRole(["SUPER_ADMIN"]);
  const initialData = await getAdminAuditLogsAction();

  return <AdminAuditClient initialData={initialData} />;
}
