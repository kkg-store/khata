import { redirect } from "next/navigation";

export default function CustomerLedgerRedirect() {
  redirect("/me/ledger");
}
