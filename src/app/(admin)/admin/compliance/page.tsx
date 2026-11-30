import { requireRole } from "@/lib/auth/guards";
import { getComplianceDataAction } from "@/app/actions/admin";
import { AdminComplianceClient } from "@/features/admin/compliance/AdminComplianceClient";

export const metadata = {
  title: "Compliance & Privacy Directorate | KKGS Khata Super Admin",
  description: "Consent logs, policy version publishing, and PECA 2016 statutory right-to-erasure workflows.",
};

export default async function AdminCompliancePage() {
  await requireRole(["SUPER_ADMIN"]);
  const data = await getComplianceDataAction();

  return <AdminComplianceClient initialData={data} />;
}
