import { requireRole } from "@/lib/auth/guards";
import {
  getAdminFeatureFlagsAction,
  getAdminSubscriptionsAction,
  getPaymentSubmissionsAction,
} from "@/app/actions/admin";
import { AdminFlagsClient } from "@/features/admin/flags/AdminFlagsClient";

export const metadata = {
  title: "Feature Flags & Plans | KKGS Khata Super Admin",
  description: "Canary rollouts, feature toggles, subscription limits, and payment approvals.",
};

export default async function AdminFlagsPage() {
  await requireRole(["SUPER_ADMIN"]);
  const [flags, plans, payments] = await Promise.all([
    getAdminFeatureFlagsAction(),
    getAdminSubscriptionsAction(),
    getPaymentSubmissionsAction(),
  ]);

  return (
    <AdminFlagsClient
      initialFlags={flags}
      initialPlans={plans}
      initialPayments={payments}
    />
  );
}
