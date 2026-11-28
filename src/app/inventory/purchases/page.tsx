import { getInventoryProductsAction, getPurchaseBillsAction } from "@/app/actions/inventory";
import { PurchasesClient } from "./PurchasesClient";

export const metadata = {
  title: "Supplier Purchases & Stock In | KKGS Khata",
};

export default async function PurchasesPage() {
  const [inventoryData, purchaseBills] = await Promise.all([
    getInventoryProductsAction(),
    getPurchaseBillsAction(),
  ]);

  return (
    <PurchasesClient
      products={inventoryData.products}
      suppliers={inventoryData.suppliers}
      initialBills={purchaseBills}
    />
  );
}
