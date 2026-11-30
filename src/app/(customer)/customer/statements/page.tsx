import { redirect } from "next/navigation";

export default function CustomerStatementsRedirect() {
  redirect("/me/statements");
}
