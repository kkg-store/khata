import { getInventoryProductsAction } from "@/app/actions/inventory";
import { InventoryClient } from "./InventoryClient";

export const metadata = {
  title: "Inventory & Stock | KKGS Khata",
};

export default async function InventoryPage() {
  const initialData = await getInventoryProductsAction();
  return <InventoryClient initialData={initialData} />;
}
