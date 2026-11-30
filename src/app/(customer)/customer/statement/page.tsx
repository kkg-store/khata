import { redirect } from "next/navigation";

export default function CustomerStatementRedirect() {
  redirect("/me/statements");
}
