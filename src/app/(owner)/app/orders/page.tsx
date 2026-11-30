import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { requireCurrentShop } from "@/lib/ledger/context";
import { prisma } from "@/lib/db/prisma";
import { getShopOrdersAction } from "@/app/actions/orders";
import { OrdersClient, OrderDto } from "./OrdersClient";

export const metadata = {
  title: "Orders Kanban | KKGS Khata",
  description: "Online and store delivery orders, packing pipeline, and delivery assignment.",
};

export default async function OwnerOrdersPage() {
  await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const { shop } = await requireCurrentShop();
  const [prefs, orders, riders] = await Promise.all([
    getServerUiPrefs(),
    getShopOrdersAction(),
    prisma.user.findMany({
      where: {
        shopMemberships: { some: { shopId: shop.id, role: "DELIVERY" } },
      },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <OrdersClient
      orders={orders as unknown as OrderDto[]}
      riders={riders.map((r) => ({ id: r.id, name: r.name || "Rider" }))}
      lang={prefs.lang}
    />
  );
}
