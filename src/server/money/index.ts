import { TransactionType } from "@/generated/prisma/client";
import { rupeesToUrduWords as rawRupeesToUrduWords } from "@/lib/money-urdu";
import { paisaToRomanUrduWords as rawPaisaToRomanUrduWords } from "@/lib/urdu-words";

/**
 * Coerces bigint, number, or string to a safe BigInt paisa value.
 */
export function toPaisaBigInt(paisa: bigint | number | string): bigint {
  if (typeof paisa === "bigint") return paisa;
  if (typeof paisa === "string") {
    const cleaned = paisa.trim().replace(/,/g, "");
    if (/^-?\d+$/.test(cleaned)) {
      return BigInt(cleaned);
    }
    // If it has a decimal point, convert as PKR to paisa
    if (/^-?\d+\.\d+$/.test(cleaned)) {
      return pkrStringToPaisa(cleaned);
    }
    throw new Error(`Invalid paisa string: "${paisa}"`);
  }
  if (Number.isSafeInteger(paisa)) {
    return BigInt(Math.trunc(paisa));
  }
  return BigInt(Math.round(paisa));
}

/**
 * Parses user PKR currency input into integer paisa without floating point error.
 * e.g. "250.50" -> 25050n, "-15" -> -1500n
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

/**
 * Integer paisa addition: a + b
 */
export function addPaisa(
  a: bigint | number | string,
  b: bigint | number | string
): bigint {
  return toPaisaBigInt(a) + toPaisaBigInt(b);
}

/**
 * Integer paisa subtraction: a - b
 */
export function subtractPaisa(
  a: bigint | number | string,
  b: bigint | number | string
): bigint {
  return toPaisaBigInt(a) - toPaisaBigInt(b);
}

/**
 * Integer paisa multiplication by integer or whole factor
 */
export function multiplyPaisa(
  amount: bigint | number | string,
  factor: number | bigint
): bigint {
  return toPaisaBigInt(amount) * BigInt(Math.trunc(Number(factor)));
}

/**
 * Computes a percentage of paisa using half-up integer division.
 * @param amount - Base amount in integer paisa
 * @param percentage - Percentage value (e.g., 10 for 10%, or bps if isBasisPoints is true)
 * @param isBasisPoints - If true, percentage is in basis points (100 bps = 1%)
 */
export function percentagePaisa(
  amount: bigint | number | string,
  percentage: number | bigint,
  isBasisPoints = false
): bigint {
  const amt = toPaisaBigInt(amount);
  const pct = BigInt(Math.trunc(Number(percentage)));
  if (isBasisPoints) {
    const numerator = amt * pct;
    return (numerator + 5000n) / 10000n;
  }
  const numerator = amt * pct;
  return (numerator + 50n) / 100n;
}

/**
 * Computes line total for a quantity in milli-units (e.g. grams or milliliters).
 * Half-up integer division by 1000.
 */
export function computeLineTotalPaisa(
  quantityMilli: number,
  ratePaisa: bigint | number | string
): bigint {
  if (!Number.isInteger(quantityMilli) || quantityMilli < 0) {
    throw new Error("quantityMilli must be a non-negative integer");
  }
  const rate = toPaisaBigInt(ratePaisa);
  const numerator = BigInt(quantityMilli) * rate;
  return (numerator + 500n) / 1000n;
}

/**
 * Formats integer paisa to PKR currency string according to en-PK convention.
 * e.g. 250050n -> "Rs 2,500.50", 100000n -> "Rs 1,000"
 */
export function formatPaisaToRupees(
  paisa: bigint | number | string,
  options?: { showSign?: boolean; currencyPrefix?: string }
): string {
  const value = toPaisaBigInt(paisa);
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

export const formatPaisa = formatPaisaToRupees;

/**
 * Converts integer paisa into Urdu script currency words.
 * e.g. 50000n -> "پانچ سو روپے فقط"
 */
export function paisaToUrduWords(paisa: bigint | number | string): string {
  const value = toPaisaBigInt(paisa);
  const rupees = value / 100n;
  return rawRupeesToUrduWords(rupees);
}

export const rupeesToUrduWords = rawRupeesToUrduWords;

/**
 * Converts integer paisa into Roman Urdu words phrasing.
 * e.g. 50000n -> "Paanch sau rupay (Rs 500)"
 */
export function paisaToRomanUrduWords(paisa: bigint | number | string): string {
  return rawPaisaToRomanUrduWords(toPaisaBigInt(paisa));
}

export interface BalanceLedgerEntryItem {
  type: TransactionType | string;
  amountPaisa: bigint | number | string;
  deletedAt?: Date | string | null;
}

/**
 * Single source of truth ledger balance computation:
 * Invariant: sum(CREDIT) - sum(PAYMENT + WAIVER) + openingBalancePaisa
 *
 * CREDIT: UDHAAR_GIVEN, LATE_FEE
 * PAYMENT: PAYMENT_RECEIVED, RETURN_CREDIT
 * WAIVER: DISCOUNT_WAIVER, BAD_DEBT_WRITEOFF
 */
export function computeBalanceFromEntries(
  entries: BalanceLedgerEntryItem[],
  openingBalancePaisa: bigint | number | string = 0n
): bigint {
  let creditSum = 0n;
  let paymentSum = 0n;
  let waiverSum = 0n;

  for (const entry of entries) {
    // Skip soft-deleted entries
    if (entry.deletedAt) continue;

    const amount = toPaisaBigInt(entry.amountPaisa);

    switch (entry.type) {
      case TransactionType.UDHAAR_GIVEN:
      case TransactionType.LATE_FEE:
      case "CREDIT":
        creditSum += amount;
        break;

      case TransactionType.PAYMENT_RECEIVED:
      case TransactionType.RETURN_CREDIT:
      case "PAYMENT":
        paymentSum += amount;
        break;

      case TransactionType.DISCOUNT_WAIVER:
      case TransactionType.BAD_DEBT_WRITEOFF:
      case "WAIVER":
        waiverSum += amount;
        break;

      default:
        // Handle custom or supplier entry types if applicable
        if (entry.type === "SUPPLIER_BILL") {
          creditSum += amount;
        } else if (entry.type === "SUPPLIER_PAYMENT") {
          paymentSum += amount;
        }
        break;
    }
  }

  const opening = toPaisaBigInt(openingBalancePaisa);
  return creditSum - (paymentSum + waiverSum) + opening;
}
