import { PartyType, TransactionType } from "@/generated/prisma/client";
import { formatPaisa } from "@/lib/money";
import type { PartyBalanceSummary, LenaDenaStatus } from "./types";

/**
 * Calculates new running balance and advance consumption for a ledger transaction.
 */
export function calculateNewBalance(
  partyType: PartyType,
  currentBalancePaisa: bigint,
  txType: TransactionType,
  amountPaisa: bigint
): { newBalancePaisa: bigint; consumedAdvancePaisa: bigint } {
  if (amountPaisa < 0n) {
    throw new Error("Transaction amount must be non-negative");
  }

  let consumedAdvancePaisa = 0n;
  let newBalancePaisa = currentBalancePaisa;

  if (partyType === PartyType.CUSTOMER) {
    switch (txType) {
      case TransactionType.UDHAAR_GIVEN:
      case TransactionType.LATE_FEE: {
        if (currentBalancePaisa < 0n) {
          // Customer has advance credit (balance is negative)
          const advanceAvailable = -currentBalancePaisa;
          if (advanceAvailable >= amountPaisa) {
            consumedAdvancePaisa = amountPaisa;
            newBalancePaisa = currentBalancePaisa + amountPaisa;
          } else {
            consumedAdvancePaisa = advanceAvailable;
            newBalancePaisa = amountPaisa - advanceAvailable;
          }
        } else {
          newBalancePaisa = currentBalancePaisa + amountPaisa;
        }
        break;
      }
      case TransactionType.PAYMENT_RECEIVED:
      case TransactionType.DISCOUNT_WAIVER:
      case TransactionType.BAD_DEBT_WRITEOFF:
      case TransactionType.RETURN_CREDIT: {
        newBalancePaisa = currentBalancePaisa - amountPaisa;
        break;
      }
      default:
        throw new Error(`Unsupported transaction type ${txType} for customer`);
    }
  } else {
    // SUPPLIER
    switch (txType) {
      case TransactionType.SUPPLIER_BILL: {
        newBalancePaisa = currentBalancePaisa + amountPaisa;
        break;
      }
      case TransactionType.SUPPLIER_PAYMENT:
      case TransactionType.DISCOUNT_WAIVER:
      case TransactionType.RETURN_CREDIT: {
        newBalancePaisa = currentBalancePaisa - amountPaisa;
        break;
      }
      default:
        throw new Error(`Unsupported transaction type ${txType} for supplier`);
    }
  }

  return { newBalancePaisa, consumedAdvancePaisa };
}

/**
 * Reverses a transaction to compute the previous balance (for soft delete or undo).
 */
export function reverseTransactionEffect(
  partyType: PartyType,
  runningBalancePaisa: bigint,
  txType: TransactionType,
  amountPaisa: bigint
): bigint {
  if (partyType === PartyType.CUSTOMER) {
    switch (txType) {
      case TransactionType.UDHAAR_GIVEN:
      case TransactionType.LATE_FEE:
        return runningBalancePaisa - amountPaisa;
      case TransactionType.PAYMENT_RECEIVED:
      case TransactionType.DISCOUNT_WAIVER:
      case TransactionType.BAD_DEBT_WRITEOFF:
      case TransactionType.RETURN_CREDIT:
        return runningBalancePaisa + amountPaisa;
      default:
        throw new Error(`Unsupported customer reversal for ${txType}`);
    }
  } else {
    switch (txType) {
      case TransactionType.SUPPLIER_BILL:
        return runningBalancePaisa - amountPaisa;
      case TransactionType.SUPPLIER_PAYMENT:
      case TransactionType.DISCOUNT_WAIVER:
      case TransactionType.RETURN_CREDIT:
        return runningBalancePaisa + amountPaisa;
      default:
        throw new Error(`Unsupported supplier reversal for ${txType}`);
    }
  }
}

/**
 * Returns a human-friendly Pakistani ledger balance summary (Lena hai / Dena hai).
 */
export function getPartyBalanceSummary(
  party: {
    id: string;
    type: PartyType;
    balancePaisa: bigint;
    creditLimitPaisa: bigint | null;
  }
): PartyBalanceSummary {
  const { id, type, balancePaisa, creditLimitPaisa } = party;

  let status: LenaDenaStatus = "NIL";
  let statusUrdu = "حساب برابر";
  let statusEnglish = "Settled (Nil)";
  let isOverLimit = false;
  let availableCreditPaisa: bigint | null = null;
  let advanceAvailablePaisa = 0n;

  if (type === PartyType.CUSTOMER) {
    if (balancePaisa > 0n) {
      status = "LENA_HAI";
      statusUrdu = "لینے ہیں (بقایا)";
      statusEnglish = "Receivable (Owed by Customer)";
      if (creditLimitPaisa !== null) {
        if (balancePaisa > creditLimitPaisa) {
          isOverLimit = true;
          availableCreditPaisa = 0n;
        } else {
          availableCreditPaisa = creditLimitPaisa - balancePaisa;
        }
      }
    } else if (balancePaisa < 0n) {
      status = "DENA_HAI";
      statusUrdu = "پیشگی ایڈوانس (دینے ہیں)";
      statusEnglish = "Advance Credit (Owed to Customer)";
      advanceAvailablePaisa = -balancePaisa;
      if (creditLimitPaisa !== null) {
        availableCreditPaisa = creditLimitPaisa + (-balancePaisa);
      }
    } else {
      if (creditLimitPaisa !== null) {
        availableCreditPaisa = creditLimitPaisa;
      }
    }
  } else {
    // SUPPLIER
    if (balancePaisa > 0n) {
      status = "DENA_HAI";
      statusUrdu = "دینے ہیں (واجب الادا)";
      statusEnglish = "Payable (Owed to Supplier)";
    } else if (balancePaisa < 0n) {
      status = "LENA_HAI";
      statusUrdu = "پیشگی ادا شدہ (لینے ہیں)";
      statusEnglish = "Advance Paid (Owed by Supplier)";
      advanceAvailablePaisa = -balancePaisa;
    }
  }

  const absPaisa = balancePaisa < 0n ? -balancePaisa : balancePaisa;
  const formatted = formatPaisa(absPaisa);

  return {
    partyId: id,
    partyType: type,
    balancePaisa,
    formatted,
    status,
    statusUrdu,
    statusEnglish,
    isOverLimit,
    creditLimitPaisa,
    availableCreditPaisa,
    advanceAvailablePaisa,
  };
}

/**
 * Checks if a transaction triggers suspicious activity thresholds.
 */
export function evaluateSuspiciousActivity(params: {
  amountPaisa: bigint;
  transactionDate?: Date;
  shopThresholdLargePaisa: bigint;
  shopSuspiciousOldHours: number;
}): { isSuspicious: boolean; reason?: string } {
  const { amountPaisa, transactionDate, shopThresholdLargePaisa, shopSuspiciousOldHours } = params;

  if (amountPaisa >= shopThresholdLargePaisa) {
    return {
      isSuspicious: true,
      reason: `Large transaction amount (${formatPaisa(amountPaisa)}) exceeds shop threshold (${formatPaisa(shopThresholdLargePaisa)})`,
    };
  }

  if (transactionDate) {
    const ageHours = (Date.now() - transactionDate.getTime()) / (1000 * 60 * 60);
    if (ageHours > shopSuspiciousOldHours) {
      return {
        isSuspicious: true,
        reason: `Backdated entry: transaction date is ${Math.round(ageHours)} hours in the past (limit: ${shopSuspiciousOldHours}h)`,
      };
    }
  }

  return { isSuspicious: false };
}
