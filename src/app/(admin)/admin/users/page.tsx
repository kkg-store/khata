import { requireRole } from "@/lib/auth/guards";
import { getAdminUsersAction } from "@/app/actions/admin";
import { AdminUsersClient } from "@/features/admin/users/AdminUsersClient";

export const metadata = {
  title: "User Accounts Directory | KKGS Khata Super Admin",
  description: "Manage global user identities, session revocation, and security status.",
};

export default async function AdminUsersPage() {
  await requireRole(["SUPER_ADMIN"]);
  const initialData = await getAdminUsersAction();

  return <AdminUsersClient initialData={initialData} />;
}
