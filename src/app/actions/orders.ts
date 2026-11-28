"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { requireRole } from "@/lib/auth/guards";
import { formatPaisa, pkrStringToPaisa } from "@/lib/money";
import { createAuditLog } from "@/lib/ledger/audit";
import {
  DeliveryType,
  ItemUnit,
  OrderStatus,
  PaymentMethod,
  TransactionType,
} from "@/generated/prisma/enums";

// Default karyana seed catalog if store has no products yet
const DEFAULT_SEED_CATEGORIES = [
  { name: "Flour, Rice & Pulses", urduName: "آٹا، چاول اور دالیں", slug: "staples" },
  { name: "Ghee & Cooking Oil", urduName: "گھی اور کوکنگ آئل", slug: "oil-ghee" },
  { name: "Tea & Sugar", urduName: "چائے، چینی اور پتی", slug: "tea-sugar" },
  { name: "Spices & Salt", urduName: "مصالحہ جات اور نمک", slug: "spices" },
  { name: "Soaps & Detergents", urduName: "صابن اور سرف", slug: "cleaning" },
];

const DEFAULT_SEED_PRODUCTS = [
  { name: "Wheat Flour 10kg", urduName: "گندم کا آٹا 10 کلو", categorySlug: "staples", unit: ItemUnit.PACK, pricePkr: "1350", costPkr: "1250" },
  { name: "Basmati Super Rice", urduName: "کرنل باسمتی چاول", categorySlug: "staples", unit: ItemUnit.KG, pricePkr: "340", costPkr: "300" },
  { name: "Daal Chana Special", urduName: "دال چنا اسپیشل", categorySlug: "staples", unit: ItemUnit.KG, pricePkr: "260", costPkr: "230" },
  { name: "Cooking Oil 1L Pouch", urduName: "کوکنگ آئل 1 لیٹر پاؤچ", categorySlug: "oil-ghee", unit: ItemUnit.LITER, pricePkr: "520", costPkr: "480" },
  { name: "Banaspati Ghee 1kg", urduName: "بناسپتی گھی 1 کلو", categorySlug: "oil-ghee", unit: ItemUnit.KG, pricePkr: "500", costPkr: "460" },
  { name: "White Sugar", urduName: "سفید چینی", categorySlug: "tea-sugar", unit: ItemUnit.KG, pricePkr: "160", costPkr: "145" },
  { name: "Tapal Danedar Tea 400g", urduName: "ٹپال دانے دار چائے", categorySlug: "tea-sugar", unit: ItemUnit.PACK, pricePkr: "650", costPkr: "590" },
  { name: "National Iodized Salt", urduName: "نیشنل آیوڈائزڈ نمک", categorySlug: "spices", unit: ItemUnit.PACK, pricePkr: "60", costPkr: "50" },
  { name: "Red Chilli Powder 200g", urduName: "سرخ مرچ پاؤڈر", categorySlug: "spices", unit: ItemUnit.PACK, pricePkr: "240", costPkr: "210" },
  { name: "Lux Beauty Soap", urduName: "لکس صابن", categorySlug: "cleaning", unit: ItemUnit.PIECE, pricePkr: "130", costPkr: "115" },
  { name: "Surf Excel 1kg", urduName: "سرف ایکسل 1 کلو", categorySlug: "cleaning", unit: ItemUnit.PACK, pricePkr: "580", costPkr: "520" },
];

export async function getStoreCatalogAction(categorySlug?: string, search?: string) {
  // Can be called by customers or store visitors
  const shop = await prisma.shop.findFirst({
    where: { isActive: true },
    include: { settings: true },
  });

  if (!shop) {
    throw new Error("No active shop found");
  }

  // Check if categories exist; seed if empty
  const categoryCount = await prisma.category.count({ where: { shopId: shop.id } });
  if (categoryCount === 0) {
    for (const cat of DEFAULT_SEED_CATEGORIES) {
      const createdCat = await prisma.category.create({
        data: {
          shopId: shop.id,
          name: cat.name,
          urduName: cat.urduName,
          slug: cat.slug,
        },
      });

      const catProducts = DEFAULT_SEED_PRODUCTS.filter((p) => p.categorySlug === cat.slug);
      for (const p of catProducts) {
        await prisma.product.create({
          data: {
            shopId: shop.id,
            categoryId: createdCat.id,
            name: p.name,
            urduName: p.urduName,
            unit: p.unit,
            costPaisa: pkrStringToPaisa(p.costPkr),
            retailPricePaisa: pkrStringToPaisa(p.pricePkr),
            currentStockMilli: 50000,
          },
        });
      }
    }
  }

  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      where: { shopId: shop.id },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.product.findMany({
      where: {
        shopId: shop.id,
        isActive: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { urduName: { contains: search } },
              ],
            }
          : {}),
      },
      include: { category: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    shop: {
      id: shop.id,
      name: shop.settings?.name ?? "KKGS",
      fullName: shop.settings?.fullName ?? "Kamran Karyana General Store",
      phone: shop.settings?.phone ?? "+92-300-0000000",
      tagline: shop.settings?.tagline ?? "آپ کا اپنا بااعتماد کریانہ اسٹور",
    },
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      urduName: c.urduName,
      slug: c.slug,
    })),
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      urduName: p.urduName,
      unit: p.unit,
      priceFormatted: formatPaisa(p.retailPricePaisa),
      pricePkr: (Number(p.retailPricePaisa) / 100).toString(),
      categoryName: p.category?.name ?? "General",
      categoryUrdu: p.category?.urduName ?? "عام اشیاء",
    })),
  };
}

export async function createOrderAction(input: {
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  deliveryAddress?: string;
  deliverySlot?: string;
  paymentMethod: PaymentMethod;
  partyId?: string;
  notes?: string;
  items: Array<{
    productId?: string;
    name: string;
    urduName?: string | null;
    quantityMilli: number;
    unit: ItemUnit;
    unitPricePkr: string;
  }>;
}) {
  const shop = await prisma.shop.findFirst({ where: { isActive: true } });
  if (!shop) throw new Error("Shop not found");

  if (!input.items || input.items.length === 0) {
    throw new Error("آرڈر میں کم از کم ایک چیز ہونی چاہیے");
  }

  let subtotalPaisa = 0n;
  const orderItemsData = input.items.map((i) => {
    const ratePaisa = pkrStringToPaisa(i.unitPricePkr);
    const lineTotal = (BigInt(i.quantityMilli) * ratePaisa + 500n) / 1000n;
    subtotalPaisa += lineTotal;
    return {
      productId: i.productId ?? null,
      name: i.name.trim(),
      urduName: i.urduName?.trim() || null,
      quantityMilli: i.quantityMilli,
      unit: i.unit,
      unitPricePaisa: ratePaisa,
      lineTotalPaisa: lineTotal,
    };
  });

  const deliveryFeePaisa = input.deliveryType === DeliveryType.HOME_DELIVERY ? 10000n : 0n; // PKR 100 delivery fee
  const totalPaisa = subtotalPaisa + deliveryFeePaisa;

  const count = await prisma.order.count({ where: { shopId: shop.id } });
  const orderNumber = `ORD-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

  const order = await prisma.order.create({
    data: {
      shopId: shop.id,
      orderNumber,
      partyId: input.partyId ?? null,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      deliveryType: input.deliveryType,
      deliveryAddress: input.deliveryAddress?.trim() || null,
      deliverySlot: input.deliverySlot?.trim() || "فوری (Next Available Slot)",
      status: OrderStatus.PENDING,
      paymentMethod: input.paymentMethod,
      subtotalPaisa,
      deliveryFeePaisa,
      totalPaisa,
      notes: input.notes?.trim() || null,
      items: {
        create: orderItemsData,
      },
    },
  });

  revalidatePath("/orders");
  revalidatePath("/delivery");

  return {
    success: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
    totalFormatted: formatPaisa(totalPaisa),
  };
}

export async function getShopOrdersAction(statusFilter?: OrderStatus) {
  const { shop } = await requireCurrentShop();

  const orders = await prisma.order.findMany({
    where: {
      shopId: shop.id,
      ...(statusFilter ? { status: statusFilter } : {}),
    },
    include: {
      party: { select: { id: true, name: true, khataNumber: true } },
      assignedTo: { select: { id: true, name: true } },
      items: true,
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    deliveryType: o.deliveryType,
    deliveryAddress: o.deliveryAddress,
    deliverySlot: o.deliverySlot,
    status: o.status,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    subtotalFormatted: formatPaisa(o.subtotalPaisa),
    deliveryFeeFormatted: formatPaisa(o.deliveryFeePaisa),
    totalFormatted: formatPaisa(o.totalPaisa),
    totalPaisa: o.totalPaisa.toString(),
    partyKhata: o.party?.khataNumber ?? null,
    assignedRider: o.assignedTo?.name ?? null,
    itemCount: o.items.length,
    items: o.items.map((i) => ({
      name: i.name,
      urduName: i.urduName,
      qty: i.quantityMilli / 1000,
      unit: i.unit,
      priceFormatted: formatPaisa(i.lineTotalPaisa),
    })),
    createdAt: o.createdAt.toISOString(),
  }));
}

export async function updateOrderStatusAction(input: {
  orderId: string;
  status: OrderStatus;
  assignedToUserId?: string;
}) {
  const { user, shop } = await requireCurrentShop();

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({
      where: { id: input.orderId, shopId: shop.id },
      include: { party: true },
    });

    let linkedTxId = order.linkedTxId;

    // If order is transitioning to DELIVERED and has a linked party with Khata payment
    if (
      input.status === OrderStatus.DELIVERED &&
      order.status !== OrderStatus.DELIVERED &&
      order.partyId &&
      order.party
    ) {
      if (order.paymentMethod === PaymentMethod.CREDIT_ADJUSTMENT || order.paymentStatus === "UNPAID") {
        // Record UDHAAR_GIVEN in party ledger
        const newBalance = order.party.balancePaisa + order.totalPaisa;
        await tx.party.update({
          where: { id: order.party.id },
          data: { balancePaisa: newBalance },
        });

        const ledgerTx = await tx.transaction.create({
          data: {
            shopId: shop.id,
            partyId: order.party.id,
            createdById: user.id,
            type: TransactionType.UDHAAR_GIVEN,
            amountPaisa: order.totalPaisa,
            runningBalancePaisa: newBalance,
            paymentMethod: PaymentMethod.CREDIT_ADJUSTMENT,
            itemNote: `ہوم ڈلیوری آرڈر #${order.orderNumber}`,
          },
        });
        linkedTxId = ledgerTx.id;
      }
    }

    await tx.order.update({
      where: { id: order.id },
      data: {
        status: input.status,
        assignedToUserId: input.assignedToUserId ?? order.assignedToUserId,
        deliveredAt: input.status === OrderStatus.DELIVERED ? new Date() : order.deliveredAt,
        linkedTxId,
      },
    });

    await createAuditLog(
      {
        shopId: shop.id,
        actorId: user.id,
        action: "UPDATE",
        entityType: "TRANSACTION",
        entityId: order.id,
        summary: `Updated order #${order.orderNumber} status to ${input.status}`,
      },
      tx
    );

    revalidatePath("/orders");
    revalidatePath("/delivery");
    if (order.partyId) revalidatePath(`/parties/${order.partyId}`);

    return { success: true };
  });
}

export async function getDeliveryPortalOrdersAction() {
  const ctx = await requireRole(["DELIVERY", "OWNER", "STAFF", "MANAGER"]);

  const shop = await prisma.shop.findFirst({ where: { isActive: true } });
  if (!shop) throw new Error("No shop found");

  const orders = await prisma.order.findMany({
    where: {
      shopId: shop.id,
      status: {
        in: [OrderStatus.PACKING, OrderStatus.OUT_FOR_DELIVERY],
      },
    },
    include: { items: true },
    orderBy: { createdAt: "asc" },
  });

  return orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    deliveryType: o.deliveryType,
    deliveryAddress: o.deliveryAddress,
    deliverySlot: o.deliverySlot,
    status: o.status,
    paymentMethod: o.paymentMethod,
    totalFormatted: formatPaisa(o.totalPaisa),
    items: o.items.map((i) => ({
      name: i.urduName || i.name,
      qty: i.quantityMilli / 1000,
      unit: i.unit,
      priceFormatted: formatPaisa(i.lineTotalPaisa),
    })),
    createdAt: o.createdAt.toISOString(),
  }));
}
