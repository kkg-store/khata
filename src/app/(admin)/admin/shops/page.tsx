import { requireRole } from "@/lib/auth/guards";
import { getAdminShopsAction } from "@/app/actions/admin";
import { AdminShopsClient } from "@/features/admin/shops/AdminShopsClient";

export const metadata = {
  title: "Shop Registry & Tenant Health | KKGS Khata Super Admin",
  description: "Monitor tenant usage, subscription plans, and manage support access grants.",
};

export default async function AdminShopsPage() {
  await requireRole(["SUPER_ADMIN"]);
  const shops = await getAdminShopsAction();

  return <AdminShopsClient initialShops={shops} />;
}
