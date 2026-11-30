import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getStaffMembersAction, getRolePermissionsAction } from "@/app/actions/staff";
import { StaffClient } from "./StaffClient";

export const metadata = {
  title: "Staff & Payroll | KKGS Khata",
  description: "Manage team members, attendance, role permissions, advances, and monthly salary payroll.",
};

export default async function OwnerStaffPage() {
  await requireRole(["OWNER", "MANAGER"]);
  const [prefs, staffData, permissions] = await Promise.all([
    getServerUiPrefs(),
    getStaffMembersAction(),
    getRolePermissionsAction(),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <StaffClient
      initialStaff={staffData.staff}
      initialWallets={staffData.wallets}
      initialPermissions={permissions}
      lang={prefs.lang}
      dict={dict}
    />
  );
}
