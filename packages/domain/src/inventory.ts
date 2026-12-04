export interface StockBatchInput {
  id: string;
  qty: number;
  costPaisa: number;
  expiryDate?: Date | null;
  receivedAt: Date;
}

export interface BatchAllocation {
  batchId: string;
  qty: number;
  costPaisa: number;
}

export class InsufficientStockError extends Error {
  constructor(requested: number, available: number) {
    super(`Insufficient stock: requested ${requested}, available ${available}`);
    this.name = "InsufficientStockError";
  }
}

/**
 * Allocates stock across batches using FIFO (receivedAt) or FEFO (earliest expiryDate).
 */
export function allocateBatches(
  batches: StockBatchInput[],
  requestedQty: number,
  strategy: "FIFO" | "FEFO" = "FEFO"
): BatchAllocation[] {
  if (requestedQty <= 0) return [];
  const totalAvailable = batches.reduce((sum, b) => sum + Math.max(0, b.qty), 0);
  if (totalAvailable < requestedQty) {
    throw new InsufficientStockError(requestedQty, totalAvailable);
  }

  const sorted = [...batches]
    .filter((b) => b.qty > 0)
    .sort((a, b) => {
      if (strategy === "FEFO") {
        if (a.expiryDate && b.expiryDate) {
          return a.expiryDate.getTime() - b.expiryDate.getTime();
        }
        if (a.expiryDate) return -1;
        if (b.expiryDate) return 1;
      }
      return a.receivedAt.getTime() - b.receivedAt.getTime();
    });

  const allocations: BatchAllocation[] = [];
  let remaining = requestedQty;
  for (const batch of sorted) {
    if (remaining <= 0) break;
    const take = Math.min(batch.qty, remaining);
    allocations.push({ batchId: batch.id, qty: take, costPaisa: batch.costPaisa });
    remaining -= take;
  }
  return allocations;
}

export function computeStocktakeDiff(
  systemQty: number,
  countedQty: number
): { diff: number; status: "match" | "surplus" | "shortage" } {
  const diff = countedQty - systemQty;
  if (diff === 0) return { diff: 0, status: "match" };
  return { diff, status: diff > 0 ? "surplus" : "shortage" };
}
