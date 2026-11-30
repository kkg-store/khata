import { redirect } from "next/navigation";

export default function CustomerReceiptsRedirect() {
  redirect("/me/receipts");
}
