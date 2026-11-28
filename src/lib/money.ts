/**
 * Integer-only PKR paisa utilities.
 * 1 PKR = 100 paisa. Never uses floating-point arithmetic for ledger math.
 */

export function pkrStringToPaisa(input: string): bigint {
  const cleaned = input.trim().replace(/,/g, "");
  if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) {
    throw new Error(`Invalid PKR amount: "${input}"`);
  }
  const negative = cleaned.startsWith("-");
  const unsigned = negative ? cleaned.slice(1) : cleaned;
  const [wholePart, fracPart = ""] = unsigned.split(".");
  const paddedFrac = (fracPart + "00").slice(0, 2);
  const paisa = BigInt(wholePart) * 100n + BigInt(paddedFrac);
  return negative ? -paisa : paisa;
}

export function formatPaisa(
  paisa: bigint | number | string,
  options?: { showSign?: boolean; currencyPrefix?: string }
): string {
  const value =
    typeof paisa === "bigint"
      ? paisa
      : typeof paisa === "string"
      ? BigInt(paisa)
      : BigInt(Math.trunc(paisa));
  const negative = value < 0n;
  const abs = negative ? -value : value;
  const whole = abs / 100n;
  const frac = Number(abs % 100n);
  const wholeFormatted = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const prefix = options?.currencyPrefix ?? "Rs ";
  const sign = negative ? "-" : options?.showSign && value > 0n ? "+" : "";
  if (frac === 0) {
    return `${sign}${prefix}${wholeFormatted}`;
  }
  return `${sign}${prefix}${wholeFormatted}.${frac.toString().padStart(2, "0")}`;
}

export const formatPaisaToPkr = formatPaisa;

export function computeLineTotalPaisa(quantityMilli: number, ratePaisa: bigint): bigint {
  if (!Number.isInteger(quantityMilli) || quantityMilli < 0) {
    throw new Error("quantityMilli must be a non-negative integer");
  }
  const numerator = BigInt(quantityMilli) * ratePaisa;
  // Half-up integer division by 1000
  return (numerator + 500n) / 1000n;
}
