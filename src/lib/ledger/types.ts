import type { PartyType, TransactionType, ItemUnit, PaymentMethod } from "@/generated/prisma/client";

export type LenaDenaStatus = "LENA_HAI" | "DENA_HAI" | "NIL";

export interface PartyBalanceSummary {
  partyId: string;
  partyType: PartyType;
  balancePaisa: bigint;
  formatted: string;
  status: LenaDenaStatus;
  statusUrdu: string;
  statusEnglish: string;
  isOverLimit: boolean;
  creditLimitPaisa: bigint | null;
  availableCreditPaisa: bigint | null;
  advanceAvailablePaisa: bigint;
}

export interface CreateTransactionInput {
  shopId: string;
  partyId: string;
  createdById: string;
  type: TransactionType;
  amountPaisa: bigint;
  quantityMilli?: number | null;
  unit?: ItemUnit | null;
  ratePaisa?: bigint | null;
  itemNote?: string | null;
  attachmentUrl?: string | null;
  paymentMethod?: PaymentMethod;
  walletAccountId?: string | null;
  transactionDate?: Date;
  dueDate?: Date | null;
  harvestDueNote?: string | null;
  clientMutationId?: string | null;
  bypassCreditLimit?: boolean;
  ownerPin?: string | null;
}

export interface TransactionCalculationResult {
  previousBalancePaisa: bigint;
  amountPaisa: bigint;
  consumedAdvancePaisa: bigint;
  newBalancePaisa: bigint;
  isReceivableBreach: boolean;
  breachAmountPaisa: bigint;
  isSuspicious: boolean;
  suspiciousReason?: string;
}
