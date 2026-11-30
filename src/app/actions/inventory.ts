"use server";

import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { revalidatePath } from "next/cache";
import { evaluateExpiry, evaluateStock } from "@/lib/inventory/expiry";
import { ItemUnit, PaymentMethod } from "@/generated/prisma/client";

export interface InventoryProductDto {
  id: string;
  name: string;
  urduName: string | null;
  sku: string | null;
  barcode: string | null;
  unit: string;
  costPaisa: string;
  retailPricePaisa: string;
  wholesalePricePaisa: string | null;
  currentStockMilli: number;
  minStockAlertMilli: number;
  expiryDate: string | null;
  isActive: boolean;
  isFeatured: boolean;
  categoryName: string | null;
  categoryId: string | null;
  stockStatus: {
    status: string;
    labelUrdu: string;
    labelEn: string;
    badgeClass: string;
  };
  expiryStatus: {
    status: string;
    daysRemaining: number | null;
    labelUrdu: string;
    labelEn: string;
    badgeClass: string;
  };
}

export async function getInventoryProductsAction() {
  const { shop } = await requireCurrentShop();

  const products = await prisma.product.findMany({
    where: { shopId: shop.id },
    include: { category: true },
    orderBy: { name: "asc" },
  });

  const categories = await prisma.category.findMany({
    where: { shopId: shop.id },
    orderBy: { name: "asc" },
  });

  const suppliers = await prisma.party.findMany({
    where: { shopId: shop.id, type: "SUPPLIER", isArchived: false },
    select: { id: true, name: true, khataNumber: true, phone: true },
    orderBy: { name: "asc" },
  });

  const mapped: InventoryProductDto[] = products.map((p) => {
    const stockStatus = evaluateStock(p.currentStockMilli, p.minStockAlertMilli);
    const expiryStatus = evaluateExpiry(p.expiryDate);

    return {
      id: p.id,
      name: p.name,
      urduName: p.urduName,
      sku: p.sku,
      barcode: p.barcode,
      unit: p.unit,
      costPaisa: p.costPaisa.toString(),
      retailPricePaisa: p.retailPricePaisa.toString(),
      wholesalePricePaisa: p.wholesalePricePaisa?.toString() ?? null,
      currentStockMilli: p.currentStockMilli,
      minStockAlertMilli: p.minStockAlertMilli,
      expiryDate: p.expiryDate ? p.expiryDate.toISOString() : null,
      isActive: p.isActive,
      isFeatured: p.isFeatured,
      categoryName: p.category?.name ?? null,
      categoryId: p.categoryId,
      stockStatus,
      expiryStatus,
    };
  });

  return {
    products: mapped,
    categories: categories.map((c) => ({ id: c.id, name: c.name, urduName: c.urduName })),
    suppliers,
  };
}

export async function createOrUpdateProductAction(data: {
  id?: string;
  name: string;
  urduName?: string;
  barcode?: string;
  categoryId?: string;
  unit: ItemUnit;
  costPaisa: number | string;
  retailPricePaisa: number | string;
  wholesalePricePaisa?: number | string;
  currentStockMilli: number;
  minStockAlertMilli?: number;
  expiryDate?: string | null;
}) {
  const { shop } = await requireCurrentShop();

  const expiryParsed = data.expiryDate ? new Date(data.expiryDate) : null;

  if (data.id) {
    const updated = await prisma.product.update({
      where: { id: data.id, shopId: shop.id },
      data: {
        name: data.name.trim(),
        urduName: data.urduName?.trim() || null,
        barcode: data.barcode?.trim() || null,
        categoryId: data.categoryId || null,
        unit: data.unit,
        costPaisa: BigInt(data.costPaisa),
        retailPricePaisa: BigInt(data.retailPricePaisa),
        wholesalePricePaisa: data.wholesalePricePaisa ? BigInt(data.wholesalePricePaisa) : null,
        currentStockMilli: data.currentStockMilli,
        minStockAlertMilli: data.minStockAlertMilli ?? 5000,
        expiryDate: expiryParsed,
      },
    });
    revalidatePath("/inventory");
    revalidatePath("/store");
    revalidatePath("/pos");
    return { success: true, productId: updated.id };
  } else {
    const created = await prisma.product.create({
      data: {
        shopId: shop.id,
        name: data.name.trim(),
        urduName: data.urduName?.trim() || null,
        barcode: data.barcode?.trim() || null,
        categoryId: data.categoryId || null,
        unit: data.unit,
        costPaisa: BigInt(data.costPaisa),
        retailPricePaisa: BigInt(data.retailPricePaisa),
        wholesalePricePaisa: data.wholesalePricePaisa ? BigInt(data.wholesalePricePaisa) : null,
        currentStockMilli: data.currentStockMilli,
        minStockAlertMilli: data.minStockAlertMilli ?? 5000,
        expiryDate: expiryParsed,
      },
    });
    revalidatePath("/inventory");
    revalidatePath("/store");
    revalidatePath("/pos");
    return { success: true, productId: created.id };
  }
}

export interface PurchaseBillItemInput {
  productId: string;
  quantityMilli: number;
  unitCostPaisa: number | string;
  lineTotalPaisa: number | string;
  batchNumber?: string;
  expiryDate?: string | null;
}

export async function createPurchaseBillAction(data: {
  partyId: string;
  billNumber: string;
  billDate?: string;
  totalAmountPaisa: number | string;
  paidAmountPaisa: number | string;
  paymentMethod: PaymentMethod;
  walletAccountId?: string;
  notes?: string;
  items: PurchaseBillItemInput[];
}) {
  const { user, shop } = await requireCurrentShop();

  const party = await prisma.party.findUnique({
    where: { id: data.partyId, shopId: shop.id },
  });

  if (!party) throw new Error("Supplier party not found");

  const totalPaisa = BigInt(data.totalAmountPaisa);
  const paidPaisa = BigInt(data.paidAmountPaisa);
  const unpaidPaisa = totalPaisa - paidPaisa;
  const billDate = data.billDate ? new Date(data.billDate) : new Date();

  return await prisma.$transaction(async (tx) => {
    // 1. Create PurchaseBill
    const bill = await tx.purchaseBill.create({
      data: {
        shopId: shop.id,
        partyId: party.id,
        billNumber: data.billNumber.trim(),
        billDate,
        totalAmountPaisa: totalPaisa,
        paidAmountPaisa: paidPaisa,
        paymentMethod: data.paymentMethod,
        walletAccountId: data.walletAccountId || null,
        notes: data.notes?.trim() || null,
        items: {
          create: data.items.map((item) => ({
            productId: item.productId,
            quantityMilli: item.quantityMilli,
            unitCostPaisa: BigInt(item.unitCostPaisa),
            lineTotalPaisa: BigInt(item.lineTotalPaisa),
            batchNumber: item.batchNumber?.trim() || null,
            expiryDate: item.expiryDate ? new Date(item.expiryDate) : null,
          })),
        },
      },
    });

    // 2. Increment stock quantity and update cost price & expiry date for each product
    for (const item of data.items) {
      const updateData: {
        currentStockMilli: { increment: number };
        costPaisa: bigint;
        expiryDate?: Date;
      } = {
        currentStockMilli: { increment: item.quantityMilli },
        costPaisa: BigInt(item.unitCostPaisa),
      };
      if (item.expiryDate) {
        updateData.expiryDate = new Date(item.expiryDate);
      }

      await tx.product.update({
        where: { id: item.productId },
        data: updateData,
      });
    }

    // 3. If cash paid from a wallet, deduct wallet balance
    if (paidPaisa > 0n && data.walletAccountId) {
      await tx.walletAccount.update({
        where: { id: data.walletAccountId, shopId: shop.id },
        data: {
          balancePaisa: { decrement: paidPaisa },
        },
      });
    }

    // 4. If supplier credit (unpaid amount > 0), record ledger transaction for Supplier
    if (unpaidPaisa > 0n) {
      const newSupplierBalance = party.balancePaisa + unpaidPaisa;
      await tx.transaction.create({
        data: {
          shopId: shop.id,
          partyId: party.id,
          type: "SUPPLIER_BILL",
          amountPaisa: unpaidPaisa,
          paymentMethod: data.paymentMethod,
          runningBalancePaisa: newSupplierBalance,
          transactionDate: billDate,
          itemNote: `Supplier bill #${data.billNumber} stock purchase (Total: ${totalPaisa / 100n}, Paid: ${paidPaisa / 100n})`,
          createdById: user.id,
        },
      });

      await tx.party.update({
        where: { id: party.id },
        data: {
          balancePaisa: newSupplierBalance,
        },
      });
    }

    revalidatePath("/inventory");
    revalidatePath("/inventory/purchases");
    revalidatePath("/cashbook");
    revalidatePath(`/parties/${party.id}`);

    return { success: true, billId: bill.id };
  });
}

export async function getPurchaseBillsAction() {
  const { shop } = await requireCurrentShop();

  const bills = await prisma.purchaseBill.findMany({
    where: { shopId: shop.id },
    include: {
      party: { select: { id: true, name: true, phone: true } },
      items: {
        include: {
          product: { select: { id: true, name: true, urduName: true, unit: true } },
        },
      },
    },
    orderBy: { billDate: "desc" },
    take: 50,
  });

  return bills.map((b) => ({
    id: b.id,
    billNumber: b.billNumber,
    billDate: b.billDate.toISOString(),
    totalAmountPaisa: b.totalAmountPaisa.toString(),
    paidAmountPaisa: b.paidAmountPaisa.toString(),
    paymentMethod: b.paymentMethod,
    supplierName: b.party.name,
    supplierPhone: b.party.phone,
    itemCount: b.items.length,
    items: b.items.map((i) => ({
      id: i.id,
      productName: i.product.name,
      urduName: i.product.urduName,
      unit: i.product.unit,
      quantityMilli: i.quantityMilli,
      unitCostPaisa: i.unitCostPaisa.toString(),
      lineTotalPaisa: i.lineTotalPaisa.toString(),
      batchNumber: i.batchNumber,
      expiryDate: i.expiryDate ? i.expiryDate.toISOString() : null,
    })),
  }));
}

export async function getLowStockAndExpiryAlertsAction() {
  const { shop } = await requireCurrentShop();

  const products = await prisma.product.findMany({
    where: { shopId: shop.id, isActive: true },
    select: {
      id: true,
      name: true,
      urduName: true,
      unit: true,
      currentStockMilli: true,
      minStockAlertMilli: true,
      expiryDate: true,
    },
  });

  const lowStock = products
    .filter((p) => p.currentStockMilli <= p.minStockAlertMilli)
    .map((p) => ({
      ...p,
      evaluation: evaluateStock(p.currentStockMilli, p.minStockAlertMilli),
    }));

  const expiring = products
    .map((p) => ({
      ...p,
      evaluation: evaluateExpiry(p.expiryDate),
    }))
    .filter((p) => p.evaluation.status === "EXPIRED" || p.evaluation.status === "CRITICAL" || p.evaluation.status === "WARNING")
    .sort((a, b) => (a.evaluation.daysRemaining ?? 999) - (b.evaluation.daysRemaining ?? 999));

  return { lowStock, expiring };
}

export async function recordPurchaseAction(data: {
  productId: string;
  supplierId?: string;
  quantity: number;
  costPaisa: number | string;
  expiryDate?: string | null;
}) {
  const { user, shop } = await requireCurrentShop();
  const quantityMilli = Math.round(data.quantity * 1000);
  const costPaisa = BigInt(data.costPaisa);
  const totalPaisa = costPaisa * BigInt(data.quantity);

  return await prisma.$transaction(async (tx) => {
    const updateData: {
      currentStockMilli: { increment: number };
      costPaisa: bigint;
      expiryDate?: Date;
    } = {
      currentStockMilli: { increment: quantityMilli },
      costPaisa,
    };
    if (data.expiryDate) {
      updateData.expiryDate = new Date(data.expiryDate);
    }
    const product = await tx.product.update({
      where: { id: data.productId, shopId: shop.id },
      data: updateData,
    });

    if (data.supplierId) {
      const party = await tx.party.findUnique({
        where: { id: data.supplierId, shopId: shop.id },
      });
      if (party) {
        await tx.purchaseBill.create({
          data: {
            shopId: shop.id,
            partyId: party.id,
            billNumber: `PB-${Date.now().toString().slice(-6)}`,
            billDate: new Date(),
            totalAmountPaisa: totalPaisa,
            paidAmountPaisa: totalPaisa,
            paymentMethod: PaymentMethod.CASH,
            notes: "Direct stock purchase recorded from inventory",
            items: {
              create: [
                {
                  productId: data.productId,
                  quantityMilli,
                  unitCostPaisa: costPaisa,
                  lineTotalPaisa: totalPaisa,
                  expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
                },
              ],
            },
          },
        });
      }
    }

    revalidatePath("/inventory");
    revalidatePath("/store");
    revalidatePath("/pos");
    return { success: true, product };
  });
}
