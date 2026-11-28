import { getStaffMembersAction } from "@/app/actions/staff";
import { StaffClient } from "./StaffClient";

export const metadata = {
  title: "Staff & Salaries | KKGS Khata",
};

export default async function StaffPage() {
  const data = await getStaffMembersAction();
  return <StaffClient initialStaff={data.staff} initialWallets={data.wallets} />;
}
