import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { requireCurrentShop } from "@/lib/ledger/context";
import { prisma } from "@/lib/db/prisma";
import { getStoreCatalogAction } from "@/app/actions/orders";
import { PosClient, PosProduct, PosParty } from "./PosClient";

export const metadata = {
  title: "Counter (POS) | KKGS Khata",
  description: "Point of sale counter, barcode scanning, cart calculation, and cash/udhaar payments.",
};

export default async function OwnerPosPage() {
  await requireRole(["OWNER", "MANAGER", "STAFF"]);
  const { shop } = await requireCurrentShop();
  const [branding, prefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
  ]);

  // Ensure store catalog is seeded if completely empty
  await getStoreCatalogAction();

  const [products, categories, parties, wallets] = await Promise.all([
    prisma.product.findMany({
      where: { shopId: shop.id, deletedAt: null },
      include: { category: true },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({
      where: { shopId: shop.id },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.party.findMany({
      where: { shopId: shop.id, type: "CUSTOMER", isArchived: false, deletedAt: null },
      select: {
        id: true,
        name: true,
        urduName: true,
        phone: true,
        balancePaisa: true,
        creditLimitPaisa: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.walletAccount.findMany({
      where: { shopId: shop.id, isActive: true },
      select: { id: true, name: true, type: true },
      orderBy: { isDefault: "desc" },
    }),
  ]);

  const mappedProducts: PosProduct[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    urduName: p.urduName,
    barcode: p.barcode,
    categoryName: p.category?.name ?? null,
    categorySlug: p.category?.slug ?? null,
    retailPricePaisa: p.retailPricePaisa,
    unit: p.unit,
    stockQty: Math.round(p.currentStockMilli / 1000),
  }));

  const mappedParties: PosParty[] = parties.map((p) => ({
    id: p.id,
    name: p.name,
    urduName: p.urduName,
    phone: p.phone,
    balancePaisa: p.balancePaisa,
    creditLimitPaisa: p.creditLimitPaisa,
  }));

  return (
    <PosClient
      products={mappedProducts}
      categories={categories}
      parties={mappedParties}
      wallets={wallets}
      shopBranding={{
        name: branding.name,
        fullName: branding.fullName,
        phone: branding.phone,
        address: branding.address,
      }}
      lang={prefs.lang}
    />
  );
}
