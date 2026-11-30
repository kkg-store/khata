import { redirect } from "next/navigation";

export default function CustomerNotificationsRedirect() {
  redirect("/me/notifications");
}
