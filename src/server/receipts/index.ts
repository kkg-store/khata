import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { ReceiptType, ReceiptStatus } from "@/generated/prisma/enums";
import {
  computeReceiptCanonicalPayload,
  computeLedgerReceiptSeal,
  formatVerificationCode,
  CanonicalReceiptData,
} from "@/lib/receipts/canonical";
import { generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";
import { formatPaisa } from "@/lib/money";
import { paisaToUrduWords } from "@/server/money";

export interface CreateReceiptInput {
  shopId: string;
  transactionId?: string | null;
  orderId?: string | null;
  partyId?: string | null;
  type?: ReceiptType;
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

export interface ReceiptCreationResult {
  receiptId: string;
  receiptNumber: string;
  publicToken: string;
  publicTokenHash: string;
  verificationCode: string;
  contentHash: string;
  ledgerSeal?: string;
  status: ReceiptStatus;
}

/**
 * Pessimistic lock sequence allocation ensuring strictly gapless monotonic receipt numbers.
 * Contract: CONTRACT-006-RECEIPT-SPEC Section 1
 * Format: KKGS-YYYY-NNNNNN (or shop prefix)
 */
export async function getNextGaplessReceiptNumber(
  shopId: string,
  year = new Date().getFullYear(),
  prefix = "KKGS",
  txClient?: Prisma.TransactionClient
): Promise<{ receiptNumber: string; sequenceNumber: number }> {
  const db = txClient ?? prisma;

  // Atomically increment the receipt sequence for the given shop and year
  const seq = await db.receiptSequence.upsert({
    where: { shopId_year: { shopId, year } },
    update: { currentNumber: { increment: 1 } },
    create: { shopId, year, currentNumber: 1 },
  });

  const padded = String(seq.currentNumber).padStart(6, "0");
  const receiptNumber = `${prefix}-${year}-${padded}`;

  return {
    receiptNumber,
    sequenceNumber: seq.currentNumber,
  };
}

/**
 * Creates a tamper-evident digital receipt with cryptographic hash and gapless sequence.
 */
export async function createDigitalReceipt(
  input: CreateReceiptInput,
  txClient?: Prisma.TransactionClient
): Promise<ReceiptCreationResult> {
  const db = txClient ?? prisma;
  const year = new Date().getFullYear();

  // Retrieve shop code prefix if available
  const shop = await db.shop.findUnique({
    where: { id: input.shopId },
    select: { slug: true, settings: { select: { name: true } } },
  });
  const prefix = shop?.settings?.name?.toUpperCase() || shop?.slug?.toUpperCase() || "KKGS";

  const { receiptNumber } = await getNextGaplessReceiptNumber(input.shopId, year, prefix, txClient);

  // Generate 32-byte public access token
  const publicToken = generateOpaqueToken(32);
  const publicTokenHash = sha256Hex(publicToken);

  const verificationCode = formatVerificationCode(receiptNumber, input.amountPaisa);
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days validity

  // Build canonical payload & content hash
  const canonicalPayload = computeReceiptCanonicalPayload({
    number: receiptNumber,
    shopId: input.shopId,
    partyId: input.partyId,
    issuedAt: new Date(),
    amountPaisa: input.amountPaisa,
    balanceBeforePaisa: input.balanceBeforePaisa,
    balanceAfterPaisa: input.balanceAfterPaisa,
    lines: input.lines.map((l) => ({
      description: l.description,
      quantity: l.quantity ?? 1,
      unit: l.unit ?? "qty",
      ratePaisa: l.ratePaisa,
      amountPaisa: l.amountPaisa,
    })),
  });
  const contentHash = sha256Hex(canonicalPayload);

  // Compute ledger seal if entryHash is provided
  const ledgerSeal = input.entryHash
    ? computeLedgerReceiptSeal(input.shopId, receiptNumber, input.amountPaisa, input.entryHash)
    : undefined;

  const receipt = await db.receipt.create({
    data: {
      shopId: input.shopId,
      number: receiptNumber,
      type: input.type ?? ReceiptType.PAYMENT_RECEIVED,
      partyId: input.partyId ?? null,
      transactionId: input.transactionId ?? null,
      orderId: input.orderId ?? null,
      amountPaisa: input.amountPaisa,
      balanceBeforePaisa: input.balanceBeforePaisa ?? null,
      balanceAfterPaisa: input.balanceAfterPaisa ?? null,
      issuedById: input.issuedById ?? null,
      supersedesId: input.supersedesId ?? null,
      status: ReceiptStatus.ISSUED,
      contentHash,
      publicTokenHash,
      expiresAt,
      lines: {
        create: input.lines.map((l) => ({
          description: l.description,
          quantity: l.quantity ?? 1,
          unit: l.unit ?? "qty",
          ratePaisa: l.ratePaisa,
          amountPaisa: l.amountPaisa,
        })),
      },
    },
  });

  return {
    receiptId: receipt.id,
    receiptNumber,
    publicToken,
    publicTokenHash,
    verificationCode,
    contentHash,
    ledgerSeal,
    status: receipt.status,
  };
}

/**
 * Creates a correction or credit note receipt that supersedes an existing sent receipt.
 * Marks the original receipt as SUPERSEDED.
 */
export async function createCorrectionReceipt(
  originalReceiptId: string,
  correctionInput: Omit<CreateReceiptInput, "supersedesId">,
  txClient?: Prisma.TransactionClient
): Promise<ReceiptCreationResult> {
  const execute = async (tx: Prisma.TransactionClient) => {
    const original = await tx.receipt.findUnique({
      where: { id: originalReceiptId },
    });
    if (!original) {
      throw new Error(`Original receipt not found: ${originalReceiptId}`);
    }

    // Mark original as SUPERSEDED
    await tx.receipt.update({
      where: { id: originalReceiptId },
      data: { status: ReceiptStatus.SUPERSEDED },
    });

    // Create the superseding correction receipt
    return createDigitalReceipt(
      {
        ...correctionInput,
        supersedesId: original.id,
      },
      tx
    );
  };

  if (txClient) {
    return execute(txClient);
  }
  return prisma.$transaction(execute);
}

/**
 * Retrieves the full canonical receipt data by ID or publicTokenHash
 */
export async function getCanonicalReceipt(identifier: {
  receiptId?: string;
  publicToken?: string;
  publicTokenHash?: string;
}): Promise<CanonicalReceiptData | null> {
  let where: Prisma.ReceiptWhereUniqueInput;
  if (identifier.receiptId) {
    where = { id: identifier.receiptId };
  } else if (identifier.publicToken) {
    where = { publicTokenHash: sha256Hex(identifier.publicToken) };
  } else if (identifier.publicTokenHash) {
    where = { publicTokenHash: identifier.publicTokenHash };
  } else {
    return null;
  }

  const receipt = await prisma.receipt.findUnique({
    where,
    include: {
      shop: { include: { settings: true, receiptSettings: true } },
      party: true,
      lines: true,
    },
  });

  if (!receipt) return null;

  const shopSettings = receipt.shop.settings;
  const receiptSettings = receipt.shop.receiptSettings;
  const verificationCode = formatVerificationCode(receipt.number, receipt.amountPaisa);

  return {
    id: receipt.id,
    number: receipt.number,
    shopId: receipt.shopId,
    partyId: receipt.partyId,
    transactionId: receipt.transactionId,
    orderId: receipt.orderId,
    type: receipt.type,
    status: receipt.status,
    issuedAt: receipt.issuedAt,
    issuedAtFormatted: receipt.issuedAt.toLocaleString("en-PK", {
      timeZone: "Asia/Karachi",
      dateStyle: "medium",
      timeStyle: "short",
    }),
    supersedesId: receipt.supersedesId,
    amountPaisa: receipt.amountPaisa,
    amountFormatted: formatPaisa(receipt.amountPaisa),
    amountInUrduWords: paisaToUrduWords(receipt.amountPaisa),
    balanceBeforePaisa: receipt.balanceBeforePaisa,
    balanceBeforeFormatted: receipt.balanceBeforePaisa ? formatPaisa(receipt.balanceBeforePaisa) : null,
    balanceAfterPaisa: receipt.balanceAfterPaisa,
    balanceAfterFormatted: receipt.balanceAfterPaisa ? formatPaisa(receipt.balanceAfterPaisa) : null,
    contentHash: receipt.contentHash,
    verificationCode,
    publicTokenHash: receipt.publicTokenHash,
    expiresAt: receipt.expiresAt,
    lines: receipt.lines.map((l) => ({
      id: l.id,
      description: l.description,
      quantity: l.quantity,
      unit: l.unit,
      ratePaisa: l.ratePaisa,
      amountPaisa: l.amountPaisa,
      rateFormatted: formatPaisa(l.ratePaisa),
      amountFormatted: formatPaisa(l.amountPaisa),
    })),
    shop: {
      id: receipt.shop.id,
      name: shopSettings?.name || "KKGS",
      fullName: shopSettings?.fullName || "Kamran Karyana General Store",
      phone: shopSettings?.phone || "+92-300-0000000",
      address: shopSettings?.address || "Main Bazaar, Pakistan",
      tagline: shopSettings?.tagline,
      footerNote: receiptSettings?.footerNote,
      returnPolicy: receiptSettings?.returnPolicy,
    },
    customer: receipt.party
      ? {
          id: receipt.party.id,
          name: receipt.party.name,
          urduName: receipt.party.urduName,
          khataNumber: receipt.party.khataNumber,
          phone: receipt.party.phone,
        }
      : null,
  };
}

/**
 * Verifies a receipt's mathematical seal and authenticity
 */
export async function verifyReceiptByCode(code: string): Promise<{
  isValid: boolean;
  receipt?: CanonicalReceiptData;
  error?: string;
}> {
  const normalized = code.trim().toUpperCase();

  // Find receipt where verification code matches
  const candidates = await prisma.receipt.findMany({
    take: 50,
    orderBy: { issuedAt: "desc" },
    select: { id: true, number: true, amountPaisa: true },
  });

  const matching = candidates.find((c) => formatVerificationCode(c.number, c.amountPaisa) === normalized);
  if (!matching) {
    return { isValid: false, error: "VERIFICATION_CODE_NOT_FOUND" };
  }

  const fullReceipt = await getCanonicalReceipt({ receiptId: matching.id });
  if (!fullReceipt) {
    return { isValid: false, error: "RECEIPT_NOT_FOUND" };
  }

  // Check content hash integrity
  const expectedPayload = computeReceiptCanonicalPayload({
    number: fullReceipt.number,
    shopId: fullReceipt.shopId,
    partyId: fullReceipt.partyId,
    issuedAt: fullReceipt.issuedAt,
    amountPaisa: fullReceipt.amountPaisa,
    balanceBeforePaisa: fullReceipt.balanceBeforePaisa,
    balanceAfterPaisa: fullReceipt.balanceAfterPaisa,
    lines: fullReceipt.lines,
  });
  const recalculatedHash = sha256Hex(expectedPayload);

  if (recalculatedHash !== fullReceipt.contentHash) {
    return {
      isValid: false,
      receipt: fullReceipt,
      error: "TAMPER_DETECTED_HASH_MISMATCH",
    };
  }

  return {
    isValid: true,
    receipt: fullReceipt,
  };
}
