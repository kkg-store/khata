import { requireRole } from "@/lib/auth/guards";
import {
  getMessagingHealthAction,
  getDeadLetterJobsAction,
  getSuppressionListAction,
} from "@/app/actions/admin";
import { AdminMessagingClient } from "@/features/admin/messaging/AdminMessagingClient";

export const metadata = {
  title: "Messaging Health & Deliverability | KKGS Khata Super Admin",
  description: "Monitor outbound message queues, dead-letter retry buffers, and global kill switch.",
};

export default async function AdminMessagingPage() {
  await requireRole(["SUPER_ADMIN"]);
  const [health, deadLetters, suppressions] = await Promise.all([
    getMessagingHealthAction(),
    getDeadLetterJobsAction(),
    getSuppressionListAction(),
  ]);

  return (
    <AdminMessagingClient
      initialHealth={health}
      initialDeadLetters={deadLetters}
      initialSuppressions={suppressions}
    />
  );
}
