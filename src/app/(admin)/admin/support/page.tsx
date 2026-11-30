import { requireRole } from "@/lib/auth/guards";
import { getSupportTicketsAction } from "@/app/actions/admin";
import { AdminSupportClient } from "@/features/admin/support/AdminSupportClient";

export const metadata = {
  title: "Customer Support Desk | KKGS Khata Super Admin",
  description: "Manage customer support inquiries, SLA response times, and store diagnostics.",
};

export default async function AdminSupportPage() {
  await requireRole(["SUPER_ADMIN"]);
  const tickets = await getSupportTicketsAction();

  return <AdminSupportClient initialTickets={tickets} />;
}
