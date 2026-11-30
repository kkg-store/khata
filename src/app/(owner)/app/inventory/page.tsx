import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getInventoryProductsAction } from "@/app/actions/inventory";
import { InventoryClient } from "./InventoryClient";

export const metadata = {
  title: "Stock & Inventory | KKGS Khata",
  description: "Product catalog, bulk price updates, barcode registry, and low-stock alerts.",
};

export default async function OwnerInventoryPage() {
  await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const [prefs, initialData] = await Promise.all([
    getServerUiPrefs(),
    getInventoryProductsAction(),
  ]);

  return <InventoryClient initialData={initialData} lang={prefs.lang} />;
}
