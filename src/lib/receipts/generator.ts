import { prisma } from "@/lib/db/prisma";
import { ReceiptType, ReceiptStatus } from "@/generated/prisma/enums";
import {
  createDigitalReceipt as serverCreateDigitalReceipt,
  getNextGaplessReceiptNumber,
  CreateReceiptInput,
  ReceiptCreationResult,
} from "@/server/receipts";
export {
  computeReceiptCanonicalPayload,
  computeLedgerReceiptSeal,
  formatVerificationCode,
  formatThermalSlip,
} from "./canonical";
export type { CanonicalReceiptData, CanonicalReceiptLineItem } from "./canonical";

export interface CreateReceiptParams {
  shopId: string;
  transactionId?: string;
  orderId?: string;
  partyId?: string;
  type: ReceiptType;
  amountPaisa: bigint;
  balanceBeforePaisa?: bigint | null;
  balanceAfterPaisa?: bigint | null;
  issuedById?: string | null;
  supersedesId?: string | null;
  entryHash?: string;
  lines: Array<{
    description: string;
    quantity?: number;
    unit?: string;
    ratePaisa: bigint;
    amountPaisa: bigint;
  }>;
}

export interface GeneratedReceiptResult {
  receiptId: string;
  receiptNumber: string;
  publicToken: string;
  verificationCode: string;
  contentHash: string;
}

/**
 * Atomically generates the next gapless sequence number for a shop in the given year.
 * Example format: KKGS-2026-000123
 */
export async function getNextReceiptNumber(shopId: string, year = new Date().getFullYear()): Promise<string> {
  const { receiptNumber } = await getNextGaplessReceiptNumber(shopId, year, "KKGS");
  return receiptNumber;
}

/**
 * Creates a tamper-evident digital receipt with cryptographic hash and token.
 */
export async function createDigitalReceipt(params: CreateReceiptParams): Promise<GeneratedReceiptResult> {
  const result: ReceiptCreationResult = await serverCreateDigitalReceipt({
    shopId: params.shopId,
    transactionId: params.transactionId,
    orderId: params.orderId,
    partyId: params.partyId,
    type: params.type,
    amountPaisa: params.amountPaisa,
    balanceBeforePaisa: params.balanceBeforePaisa,
    balanceAfterPaisa: params.balanceAfterPaisa,
    issuedById: params.issuedById,
    supersedesId: params.supersedesId,
    entryHash: params.entryHash,
    lines: params.lines,
  });

  return {
    receiptId: result.receiptId,
    receiptNumber: result.receiptNumber,
    publicToken: result.publicToken,
    verificationCode: result.verificationCode,
    contentHash: result.contentHash,
  };
}
