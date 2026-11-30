import { redirect } from "next/navigation";

export default function CustomerShopRedirect() {
  redirect("/me/shop");
}
