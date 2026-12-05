export interface ReturnLineInput {
  qtyReturned: number;
  unitPricePaisa: number;
  restockable: boolean;
}

export interface ReturnSummary {
  refundPaisa: number;
  restockQty: number;
  wastageQty: number;
}

export function computeReturnSummary(lines: ReturnLineInput[]): ReturnSummary {
  let refundPaisa = 0;
  let restockQty = 0;
  let wastageQty = 0;

  for (const line of lines) {
    const qty = Math.max(0, line.qtyReturned);
    refundPaisa += qty * Math.max(0, line.unitPricePaisa);
    if (line.restockable) restockQty += qty;
    else wastageQty += qty;
  }

  return { refundPaisa, restockQty, wastageQty };
}
