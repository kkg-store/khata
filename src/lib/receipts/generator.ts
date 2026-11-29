import { prisma } from "@/lib/db/prisma";
import { sha256Hex, generateOpaqueToken } from "@/lib/security/crypto";
import { formatPaisa } from "@/lib/money";
import { ReceiptType, ReceiptStatus } from "@/generated/prisma/enums";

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
 * Atomically generates the next sequence number for a shop in the given year.
 * Example format: KKGS-R-2026-000123
 */
export async function getNextReceiptNumber(shopId: string, year = new Date().getFullYear()): Promise<string> {
  const sequence = await prisma.receiptSequence.upsert({
    where: { shopId_year: { shopId, year } },
    update: { currentNumber: { increment: 1 } },
    create: { shopId, year, currentNumber: 1 },
  });

  const padded = String(sequence.currentNumber).padStart(6, "0");
  return `KKGS-R-${year}-${padded}`;
}

/**
 * Creates a tamper-evident digital receipt with cryptographic hash and token.
 */
export async function createDigitalReceipt(params: CreateReceiptParams): Promise<GeneratedReceiptResult> {
  const year = new Date().getFullYear();
  const receiptNumber = await getNextReceiptNumber(params.shopId, year);

  // Generate public access token (32 bytes hex)
  const publicToken = generateOpaqueToken(32);
  const publicTokenHash = sha256Hex(publicToken);

  // Verification code for easy lookup & QR verification
  const verificationCode = `KKGS-VER-${sha256Hex(receiptNumber + params.amountPaisa.toString()).slice(0, 8).toUpperCase()}`;

  // 90-day expiry for web access
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

  // Canonical payload for tamper-evident hash
  const canonicalPayload = JSON.stringify({
    shopId: params.shopId,
    number: receiptNumber,
    type: params.type,
    partyId: params.partyId ?? null,
    amountPaisa: params.amountPaisa.toString(),
    balanceBeforePaisa: params.balanceBeforePaisa ? params.balanceBeforePaisa.toString() : null,
    balanceAfterPaisa: params.balanceAfterPaisa ? params.balanceAfterPaisa.toString() : null,
    lines: params.lines.map((l) => ({
      description: l.description,
      quantity: l.quantity ?? 1,
      unit: l.unit ?? "qty",
      ratePaisa: l.ratePaisa.toString(),
      amountPaisa: l.amountPaisa.toString(),
    })),
  });

  const contentHash = sha256Hex(canonicalPayload);

  const receipt = await prisma.receipt.create({
    data: {
      shopId: params.shopId,
      number: receiptNumber,
      type: params.type,
      partyId: params.partyId ?? null,
      transactionId: params.transactionId ?? null,
      orderId: params.orderId ?? null,
      amountPaisa: params.amountPaisa,
      balanceBeforePaisa: params.balanceBeforePaisa ?? null,
      balanceAfterPaisa: params.balanceAfterPaisa ?? null,
      issuedById: params.issuedById ?? null,
      status: ReceiptStatus.ISSUED,
      contentHash,
      publicTokenHash,
      expiresAt,
      lines: {
        create: params.lines.map((line) => ({
          description: line.description,
          quantity: line.quantity ?? 1,
          unit: line.unit ?? "qty",
          ratePaisa: line.ratePaisa,
          amountPaisa: line.amountPaisa,
        })),
      },
    },
  });

  return {
    receiptId: receipt.id,
    receiptNumber,
    publicToken,
    verificationCode,
    contentHash,
  };
}
