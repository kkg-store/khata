import { redirect } from "next/navigation";

export default function CustomerHouseholdRedirect() {
  redirect("/me/household");
}
