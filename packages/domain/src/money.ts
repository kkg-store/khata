/**
 * Pure integer-paisa money helpers.
 * Rounding rule: half-up to nearest integer paisa (Math.round).
 * Never use floating-point for stored balances or ledger math.
 */

export function toPaisa(rupees: number): number {
  return Math.round(rupees * 100);
}

export function fromPaisa(paisa: number): number {
  return paisa / 100;
}

export function formatMoney(
  paisa: number,
  options?: { locale?: "en-PK" | "ur-PK"; showDecimals?: boolean }
): string {
  const locale = options?.locale ?? "en-PK";
  const showDecimals = options?.showDecimals ?? paisa % 100 !== 0;
  const absRupees = Math.abs(paisa) / 100;
  const formatted = absRupees.toLocaleString(locale, {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  const sign = paisa < 0 ? "-" : "";
  return `${sign}Rs ${formatted}`;
}

export function applyPercentDiscount(paisa: number, percent: number): number {
  if (percent <= 0) return 0;
  if (percent >= 100) return paisa;
  return Math.round((paisa * percent) / 100);
}
