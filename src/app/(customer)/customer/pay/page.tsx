import { redirect } from "next/navigation";

export default function CustomerPayRedirect() {
  redirect("/me/pay");
}
