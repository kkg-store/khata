import { requireRole } from "@/lib/auth/guards";
import { getAnnouncementsAction } from "@/app/actions/admin";
import { AdminAnnouncementsClient } from "@/features/admin/announcements/AdminAnnouncementsClient";

export const metadata = {
  title: "System Announcements | KKGS Khata Super Admin",
  description: "Broadcast global announcements and schedule system maintenance windows.",
};

export default async function AdminAnnouncementsPage() {
  await requireRole(["SUPER_ADMIN"]);
  const announcements = await getAnnouncementsAction();

  return <AdminAnnouncementsClient initialAnnouncements={announcements} />;
}
