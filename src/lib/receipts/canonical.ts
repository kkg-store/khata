import { sha256Hex } from "@/lib/security/crypto";
import { formatPaisa } from "@/lib/money";
import { paisaToUrduWords } from "@/server/money";
import { ReceiptType, ReceiptStatus } from "@/generated/prisma/enums";

export interface CanonicalReceiptLineItem {
  id?: string;
  description: string;
  quantity: number;
  unit: string;
  ratePaisa: bigint;
  amountPaisa: bigint;
  rateFormatted: string;
  amountFormatted: string;
}

export interface CanonicalReceiptData {
  id: string;
  number: string;
  shopId: string;
  partyId?: string | null;
  transactionId?: string | null;
  orderId?: string | null;
  type: ReceiptType;
  status: ReceiptStatus;
  issuedAt: Date;
  issuedAtFormatted: string;
  supersedesId?: string | null;
  amountPaisa: bigint;
  amountFormatted: string;
  amountInUrduWords: string;
  balanceBeforePaisa?: bigint | null;
  balanceBeforeFormatted?: string | null;
  balanceAfterPaisa?: bigint | null;
  balanceAfterFormatted?: string | null;
  contentHash: string;
  verificationCode: string;
  publicToken?: string;
  publicTokenHash: string;
  expiresAt: Date;
  lines: CanonicalReceiptLineItem[];
  shop: {
    id: string;
    name: string;
    fullName: string;
    phone: string;
    address: string;
    tagline?: string | null;
    footerNote?: string | null;
    returnPolicy?: string | null;
  };
  customer?: {
    id: string;
    name: string;
    urduName?: string | null;
    khataNumber: string;
    phone?: string | null;
  } | null;
}

/**
 * Computes deterministic JSON string representation of receipt content.
 * Contract: CONTRACT-006-RECEIPT-SPEC Section 2.1
 */
export function computeReceiptCanonicalPayload(receipt: {
  number: string;
  shopId: string;
  partyId?: string | null;
  issuedAt: Date | string;
  amountPaisa: bigint | string;
  balanceBeforePaisa?: bigint | string | null;
  balanceAfterPaisa?: bigint | string | null;
  lines: Array<{
    description: string;
    quantity: number;
    unit: string;
    ratePaisa: bigint | string;
    amountPaisa: bigint | string;
  }>;
}): string {
  return JSON.stringify({
    number: receipt.number,
    shopId: receipt.shopId,
    partyId: receipt.partyId ?? null,
    issuedAt: typeof receipt.issuedAt === "string" ? receipt.issuedAt : receipt.issuedAt.toISOString(),
    amountPaisa: receipt.amountPaisa.toString(),
    balanceBeforePaisa: receipt.balanceBeforePaisa?.toString() ?? null,
    balanceAfterPaisa: receipt.balanceAfterPaisa?.toString() ?? null,
    lines: receipt.lines.map((l) => ({
      description: l.description,
      quantity: l.quantity,
      unit: l.unit,
      ratePaisa: l.ratePaisa.toString(),
      amountPaisa: l.amountPaisa.toString(),
    })),
  });
}

/**
 * Cryptographic seal tied to ledger entry
 * Contract: sha256(shopId + receiptNumber + amountPaisa + entryHash)
 */
export function computeLedgerReceiptSeal(
  shopId: string,
  receiptNumber: string,
  amountPaisa: bigint | string,
  entryHash: string
): string {
  return sha256Hex(`${shopId}:${receiptNumber}:${amountPaisa.toString()}:${entryHash}`);
}

/**
 * Computes standard 8-character verification code from receipt number and amount
 */
export function formatVerificationCode(receiptNumber: string, amountPaisa: bigint | string): string {
  const hash = sha256Hex(`${receiptNumber}:${amountPaisa.toString()}`).slice(0, 8).toUpperCase();
  return `KKGS-VER-${hash}`;
}

/**
 * Formats standard thermal receipt slip for ESC/POS printers (58mm = 32 cols, 80mm = 48 cols)
 * Contract: CONTRACT-006-RECEIPT-SPEC Section 3
 */
export function formatThermalSlip(
  receipt: CanonicalReceiptData,
  options: { width?: 32 | 48 } = {}
): string {
  const width = options.width ?? 32;
  const pad = (str: string, len: number, align: "left" | "right" | "center" = "left"): string => {
    if (str.length >= len) return str.slice(0, len);
    const diff = len - str.length;
    if (align === "right") return " ".repeat(diff) + str;
    if (align === "center") {
      const left = Math.floor(diff / 2);
      const right = diff - left;
      return " ".repeat(left) + str + " ".repeat(right);
    }
    return str + " ".repeat(diff);
  };

  const line = (char = "-") => char.repeat(width);
  const border = "+" + "-".repeat(width - 2) + "+";

  const rows: string[] = [];

  // Shop Header Box
  rows.push(border);
  rows.push(`|${pad(receipt.shop.fullName.toUpperCase(), width - 2, "center")}|`);
  if (receipt.shop.address) {
    rows.push(`|${pad(receipt.shop.address, width - 2, "center")}|`);
  }
  if (receipt.shop.phone) {
    rows.push(`|${pad(`Tel: ${receipt.shop.phone}`, width - 2, "center")}|`);
  }
  rows.push(border);

  // Metadata Strip
  rows.push(`Receipt: ${receipt.number}`);
  rows.push(`Date:    ${receipt.issuedAtFormatted}`);
  if (receipt.customer) {
    rows.push(`Customer: ${receipt.customer.name} (${receipt.customer.khataNumber})`);
  }
  if (receipt.supersedesId) {
    rows.push(`Status:  CORRECTION / SUPERSEDING`);
  }
  rows.push(line("-"));

  // Items Header
  if (width === 32) {
    rows.push("ITEM           QTY  RATE  AMOUNT");
    rows.push(line("-"));
    for (const item of receipt.lines) {
      const name = pad(item.description, 13, "left");
      const qty = pad(`${item.quantity}${item.unit.slice(0, 2)}`, 4, "left");
      const rate = pad(formatPaisa(item.ratePaisa).replace("Rs ", "").replace(".00", ""), 5, "right");
      const amt = pad(formatPaisa(item.amountPaisa).replace("Rs ", "").replace(".00", ""), 6, "right");
      rows.push(`${name} ${qty} ${rate} ${amt}`);
    }
  } else {
    rows.push(pad("ITEM", 20) + pad("QTY", 6, "center") + pad("RATE", 10, "right") + pad("AMOUNT", 12, "right"));
    rows.push(line("-"));
    for (const item of receipt.lines) {
      const name = pad(item.description, 20, "left");
      const qty = pad(`${item.quantity} ${item.unit}`, 6, "center");
      const rate = pad(item.rateFormatted, 10, "right");
      const amt = pad(item.amountFormatted, 12, "right");
      rows.push(`${name}${qty}${rate}${amt}`);
    }
  }
  rows.push(line("-"));

  // Totals
  const subtotalStr = receipt.amountFormatted;
  rows.push(`${pad("TOTAL:", width - 15)} ${pad(subtotalStr, 14, "right")}`);

  if (receipt.balanceBeforeFormatted) {
    rows.push(`${pad("Previous Balance:", width - 15)} ${pad(receipt.balanceBeforeFormatted, 14, "right")}`);
  }
  if (receipt.balanceAfterFormatted) {
    rows.push(`${pad("Remaining Udhaar:", width - 15)} ${pad(receipt.balanceAfterFormatted, 14, "right")}`);
  }

  rows.push(line("-"));
  // Urdu Thank you & Verification notice
  rows.push(pad("خریداری کا شکریہ!", width, "center"));
  rows.push(pad("برائے مہربانی اپنا کھاتہ چیک رکھیں", width, "center"));
  rows.push(pad(`Code: ${receipt.verificationCode}`, width, "center"));
  rows.push(border);

  return rows.join("\n");
}
