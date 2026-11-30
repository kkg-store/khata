"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { createAuditLog } from "@/lib/ledger/audit";
import { getRequestMeta } from "@/lib/auth/guards";

export interface DeliveryArea {
  id: string;
  name: string;
  feePaisa: number;
  freeAbovePaisa: number;
}

export interface TimeSlot {
  id: string;
  label: string;
  labelUrdu: string;
  active: boolean;
}

export interface StoreOffer {
  id: string;
  title: string;
  titleUrdu: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface ProductBundle {
  id: string;
  name: string;
  nameUrdu: string;
  items: string;
  pricePaisa: number;
  originalPaisa: number;
  active: boolean;
}

export interface StorefrontSettings {
  status: "OPEN" | "CLOSED" | "BACK_AT";
  backAtTime: string;
  minOrderPaisa: number;
  deliveryAreas: DeliveryArea[];
  timeSlots: TimeSlot[];
  offers: StoreOffer[];
  bundles: ProductBundle[];
  estimatedDeliveryMins: number;
  freeDeliveryThresholdPaisa: number;
}

const DEFAULT_SETTINGS: StorefrontSettings = {
  status: "OPEN",
  backAtTime: "05:00 PM",
  minOrderPaisa: 50000, // Rs. 500
  estimatedDeliveryMins: 35,
  freeDeliveryThresholdPaisa: 250000, // Rs. 2,500
  deliveryAreas: [
    { id: "area-1", name: "Main Bazaar & Surrounding (مین بازار)", feePaisa: 5000, freeAbovePaisa: 150000 },
    { id: "area-2", name: "Model Town & Satellite (ماڈل ٹاؤن)", feePaisa: 10000, freeAbovePaisa: 200000 },
    { id: "area-3", name: "DHA / Cantt Outskirts (کینٹ)", feePaisa: 15000, freeAbovePaisa: 300000 },
  ],
  timeSlots: [
    { id: "slot-1", label: "09:00 AM - 12:00 PM (Morning)", labelUrdu: "صبح 9 تا 12 بجے", active: true },
    { id: "slot-2", label: "02:00 PM - 05:00 PM (Afternoon)", labelUrdu: "دوپہر 2 تا 5 بجے", active: true },
    { id: "slot-3", label: "06:00 PM - 09:00 PM (Evening)", labelUrdu: "شام 6 تا 9 بجے", active: true },
    { id: "slot-4", label: "09:00 PM - 11:00 PM (Night)", labelUrdu: "رات 9 تا 11 بجے", active: false },
  ],
  offers: [
    {
      id: "offer-1",
      title: "10% off Cooking Oil & Ghee",
      titleUrdu: "کوکنگ آئل اور گھی پر 10 فیصد رعایت",
      discountPercent: 10,
      startDate: "2026-11-01",
      endDate: "2026-12-31",
      active: true,
    },
    {
      id: "offer-2",
      title: "Flour & Rice Mega Discount",
      titleUrdu: "آٹا اور چاول میگا ڈسکاؤنٹ",
      discountPercent: 5,
      startDate: "2026-11-15",
      endDate: "2026-12-15",
      active: true,
    },
  ],
  bundles: [
    {
      id: "bundle-1",
      name: "Weekly Ration Pack (ہفتہ وار راشن)",
      nameUrdu: "ہفتہ وار راشن پیک",
      items: "Atta 10kg, Daal Chana 1kg, Sugar 2kg, Cooking Oil 2L",
      pricePaisa: 420000,
      originalPaisa: 465000,
      active: true,
    },
    {
      id: "bundle-2",
      name: "Tea Time Essentials (چائے کا سامان)",
      nameUrdu: "چائے ٹائم بنڈل",
      items: "Tapal Danedar 400g, Milk Pack 1L x 4, Sugar 1kg, Biscuits Pack",
      pricePaisa: 155000,
      originalPaisa: 175000,
      active: true,
    },
  ],
};

export async function getStorefrontSettingsAction(): Promise<{
  settings: StorefrontSettings;
  shopSlug: string;
  shopName: string;
  phone: string;
}> {
  const { shop } = await requireCurrentShop();

  const shopSettings = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
  });

  const rawDetails = shopSettings?.paymentDetails as Record<string, unknown> | null;
  const storefrontData = (rawDetails?.storefront as Partial<StorefrontSettings>) || {};

  const mergedSettings: StorefrontSettings = {
    status: storefrontData.status || (shopSettings?.onlineStoreEnabled ? "OPEN" : "CLOSED"),
    backAtTime: storefrontData.backAtTime || DEFAULT_SETTINGS.backAtTime,
    minOrderPaisa: storefrontData.minOrderPaisa ?? DEFAULT_SETTINGS.minOrderPaisa,
    estimatedDeliveryMins: storefrontData.estimatedDeliveryMins ?? DEFAULT_SETTINGS.estimatedDeliveryMins,
    freeDeliveryThresholdPaisa: storefrontData.freeDeliveryThresholdPaisa ?? DEFAULT_SETTINGS.freeDeliveryThresholdPaisa,
    deliveryAreas: storefrontData.deliveryAreas && storefrontData.deliveryAreas.length > 0
      ? storefrontData.deliveryAreas
      : DEFAULT_SETTINGS.deliveryAreas,
    timeSlots: storefrontData.timeSlots && storefrontData.timeSlots.length > 0
      ? storefrontData.timeSlots
      : DEFAULT_SETTINGS.timeSlots,
    offers: storefrontData.offers ?? DEFAULT_SETTINGS.offers,
    bundles: storefrontData.bundles ?? DEFAULT_SETTINGS.bundles,
  };

  return {
    settings: mergedSettings,
    shopSlug: shop.slug,
    shopName: shopSettings?.name || "KKGS Khata",
    phone: shopSettings?.phone || "+92-300-0000000",
  };
}

export async function updateStorefrontSettingsAction(
  updates: Partial<StorefrontSettings>
): Promise<{ success: boolean; message: string }> {
  const { shop, user } = await requireCurrentShop();
  const meta = await getRequestMeta();

  const current = await prisma.shopSettings.findUnique({
    where: { shopId: shop.id },
  });

  const existingDetails = (current?.paymentDetails as Record<string, unknown>) || {};
  const currentStorefront = (existingDetails.storefront as Partial<StorefrontSettings>) || {};

  const updatedStorefront: StorefrontSettings = {
    ...DEFAULT_SETTINGS,
    ...currentStorefront,
    ...updates,
  };

  const isStoreOpen = updatedStorefront.status === "OPEN";

  await prisma.shopSettings.update({
    where: { shopId: shop.id },
    data: {
      onlineStoreEnabled: isStoreOpen,
      paymentDetails: JSON.parse(JSON.stringify({
        ...existingDetails,
        storefront: updatedStorefront,
      })),
    },
  });

  await createAuditLog({
    shopId: shop.id,
    actorId: user.id,
    action: "UPDATE_STOREFRONT_SETTINGS",
    entityType: "SHOP_SETTINGS",
    entityId: shop.id,
    summary: `Updated storefront status to ${updatedStorefront.status}`,
    ipAddress: meta.ipAddress,
  });

  revalidatePath("/app/storefront");
  revalidatePath("/storefront");
  revalidatePath("/store");

  return { success: true, message: "آن لائن دکان کی ترتیبات محفوظ ہو گئیں (Settings saved successfully)" };
}
