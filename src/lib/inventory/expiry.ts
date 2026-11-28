export type ExpiryStatus = "EXPIRED" | "CRITICAL" | "WARNING" | "GOOD" | "NONE";
export type StockStatus = "OUT_OF_STOCK" | "LOW_STOCK" | "IN_STOCK";

export interface ExpiryEvaluation {
  status: ExpiryStatus;
  daysRemaining: number | null;
  labelUrdu: string;
  labelEn: string;
  badgeClass: string;
}

export interface StockEvaluation {
  status: StockStatus;
  labelUrdu: string;
  labelEn: string;
  badgeClass: string;
}

export function evaluateExpiry(expiryDate: Date | string | null | undefined, referenceDate = new Date()): ExpiryEvaluation {
  if (!expiryDate) {
    return {
      status: "NONE",
      daysRemaining: null,
      labelUrdu: "غیر معینہ",
      labelEn: "No Expiry",
      badgeClass: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
    };
  }

  const exp = typeof expiryDate === "string" ? new Date(expiryDate) : expiryDate;
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffTime = exp.getTime() - referenceDate.getTime();
  const daysRemaining = Math.ceil(diffTime / msPerDay);

  if (daysRemaining < 0) {
    return {
      status: "EXPIRED",
      daysRemaining,
      labelUrdu: `میعاد ختم (${Math.abs(daysRemaining)} دن پہلے)`,
      labelEn: `Expired (${Math.abs(daysRemaining)}d ago)`,
      badgeClass: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 font-bold border border-red-300",
    };
  }

  if (daysRemaining <= 7) {
    return {
      status: "CRITICAL",
      daysRemaining,
      labelUrdu: `فوری ختم (${daysRemaining} دن)`,
      labelEn: `Expiring Soon (${daysRemaining}d)`,
      badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-semibold border border-amber-300",
    };
  }

  if (daysRemaining <= 30) {
    return {
      status: "WARNING",
      daysRemaining,
      labelUrdu: `قریب الختم (${daysRemaining} دن)`,
      labelEn: `Expires in ${daysRemaining}d`,
      badgeClass: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
    };
  }

  return {
    status: "GOOD",
    daysRemaining,
    labelUrdu: `محفوظ (${daysRemaining} دن)`,
    labelEn: `Good (${daysRemaining}d)`,
    badgeClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  };
}

export function evaluateStock(currentStockMilli: number, minStockAlertMilli: number): StockEvaluation {
  if (currentStockMilli <= 0) {
    return {
      status: "OUT_OF_STOCK",
      labelUrdu: "اسٹاک ختم",
      labelEn: "Out of Stock",
      badgeClass: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 font-bold",
    };
  }

  if (currentStockMilli <= minStockAlertMilli) {
    return {
      status: "LOW_STOCK",
      labelUrdu: "کم اسٹاک",
      labelEn: "Low Stock",
      badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-semibold",
    };
  }

  return {
    status: "IN_STOCK",
    labelUrdu: "دستیاب",
    labelEn: "In Stock",
    badgeClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  };
}
