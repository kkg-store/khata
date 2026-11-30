import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import {
  getOwnerHomeSummary,
  getWhoOwesYouList,
  getFollowUpsDueToday,
} from "@/server/queries/home";
import { getTransactions } from "@/server/queries/khata";
import { OwnerHomeView } from "@/components/dashboard/OwnerHomeView";

export default async function OwnerHomePage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const [summary, whoOwesYou, followUps, txData, branding] = await Promise.all([
    getOwnerHomeSummary(),
    getWhoOwesYouList(6),
    getFollowUpsDueToday(),
    getTransactions({ limit: 8 }),
    getActiveShopBranding(),
  ]);

  const todayFormatted = new Intl.DateTimeFormat("en-PK", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <OwnerHomeView
      summary={summary}
      whoOwesYou={whoOwesYou}
      followUps={followUps}
      recentTransactions={txData.transactions}
      shopName={branding?.fullName || "Kamran Karyana General Store"}
      ownerName={ctx.user.name || "Owner"}
      todayDateFormatted={todayFormatted}
    />
  );
}
