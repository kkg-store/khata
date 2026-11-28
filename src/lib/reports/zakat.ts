import { formatPaisa } from "@/lib/money";

export interface ZakatCalculationResult {
  cashInWalletsPaisa: bigint;
  recoverableReceivablesPaisa: bigint;
  totalAssetsPaisa: bigint;
  shortTermPayablesPaisa: bigint;
  netZakatablePaisa: bigint;
  zakatDuePaisa: bigint; // 2.5%
  formatted: {
    cashInWallets: string;
    recoverableReceivables: string;
    totalAssets: string;
    shortTermPayables: string;
    netZakatable: string;
    zakatDue: string;
  };
}

/**
 * Calculates Zakat (2.5%) on shop assets and recoverable debt per Islamic guidelines.
 * 1 PKR = 100 paisa. 2.5% = 25 / 1000.
 */
export function calculateShopZakat(params: {
  cashInWalletsPaisa: bigint;
  recoverableReceivablesPaisa: bigint;
  shortTermPayablesPaisa: bigint;
}): ZakatCalculationResult {
  const { cashInWalletsPaisa, recoverableReceivablesPaisa, shortTermPayablesPaisa } = params;

  const totalAssetsPaisa = cashInWalletsPaisa + recoverableReceivablesPaisa;
  const netZakatablePaisa =
    totalAssetsPaisa > shortTermPayablesPaisa ? totalAssetsPaisa - shortTermPayablesPaisa : 0n;

  // Exact 2.5% integer math
  const zakatDuePaisa = (netZakatablePaisa * 25n) / 1000n;

  return {
    cashInWalletsPaisa,
    recoverableReceivablesPaisa,
    totalAssetsPaisa,
    shortTermPayablesPaisa,
    netZakatablePaisa,
    zakatDuePaisa,
    formatted: {
      cashInWallets: formatPaisa(cashInWalletsPaisa),
      recoverableReceivables: formatPaisa(recoverableReceivablesPaisa),
      totalAssets: formatPaisa(totalAssetsPaisa),
      shortTermPayables: formatPaisa(shortTermPayablesPaisa),
      netZakatable: formatPaisa(netZakatablePaisa),
      zakatDue: formatPaisa(zakatDuePaisa),
    },
  };
}
