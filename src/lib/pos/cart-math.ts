import { computeLineTotalPaisa } from "@/lib/money";
import type { ItemUnit } from "@/generated/prisma/enums";

export interface CartLineItem {
  name: string;
  urduName?: string | null;
  quantityMilli: number;
  unit: ItemUnit;
  ratePaisa: bigint;
}

export function computePosCartTotals(
  items: CartLineItem[],
  discountPaisa = 0n
): {
  subtotalPaisa: bigint;
  discountPaisa: bigint;
  totalPaisa: bigint;
} {
  let subtotalPaisa = 0n;
  for (const item of items) {
    const lineTotal = computeLineTotalPaisa(item.quantityMilli, item.ratePaisa);
    subtotalPaisa += lineTotal;
  }

  const effectiveDiscount = discountPaisa > subtotalPaisa ? subtotalPaisa : discountPaisa;
  const totalPaisa = subtotalPaisa - effectiveDiscount;

  return {
    subtotalPaisa,
    discountPaisa: effectiveDiscount,
    totalPaisa,
  };
}

export function computeChangePaisa(
  totalPaisa: bigint,
  amountTenderedPaisa: bigint
): {
  changePaisa: bigint;
  remainingDebtPaisa: bigint;
} {
  if (amountTenderedPaisa >= totalPaisa) {
    return {
      changePaisa: amountTenderedPaisa - totalPaisa,
      remainingDebtPaisa: 0n,
    };
  }

  return {
    changePaisa: 0n,
    remainingDebtPaisa: totalPaisa - amountTenderedPaisa,
  };
}

export function generateReceiptNumber(shopSlug: string, count: number): string {
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const seq = (count + 1).toString().padStart(4, "0");
  return `${shopSlug.toUpperCase()}-${dateStr}-${seq}`;
}
