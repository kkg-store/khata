"use server";

import { prisma } from "@/lib/db/prisma";
import { requireVerifiedUser } from "@/lib/auth/guards";
import { formatPaisa } from "@/lib/money";
import { sha256Hex } from "@/lib/security/crypto";
import { ReceiptDeliveryStatus, ReceiptType } from "@/generated/prisma/enums";
import { createDigitalReceipt } from "@/lib/receipts/generator";
import { render } from "@react-email/render";
import { ReceiptEmail, renderReceiptPlainText } from "@/emails/ReceiptEmail";
import QRCode from "qrcode";
import nodemailer from "nodemailer";

export type ActionResult<T = undefined> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string };

export async function createReceiptForTransactionAction(
  transactionId: string,
  recipientEmail?: string
): Promise<ActionResult<{ receiptId: string; receiptNumber: string; publicUrl: string; verifyCode: string }>> {
  const { user } = await requireVerifiedUser();

  const tx = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: {
      party: true,
      shop: { include: { settings: true } },
    },
  });

  if (!tx || !tx.shop) {
    return { ok: false, error: "Transaction not found." };
  }

  // Determine receipt type
  const isCredit = tx.type === "PAYMENT_RECEIVED" || tx.type === "RETURN_CREDIT";
  const receiptType: ReceiptType = isCredit ? ReceiptType.PAYMENT_RECEIVED : ReceiptType.UDHAAR_ENTRY;

  // Determine line description
  const description =
    tx.itemNote ||
    (tx.type === "PAYMENT_RECEIVED"
      ? "Payment Received (Udhaar Wapsi)"
      : tx.type === "UDHAAR_GIVEN"
        ? "Udhaar Sale / Goods Given"
        : tx.type);

  // Generate the digital receipt
  const receiptResult = await createDigitalReceipt({
    shopId: tx.shopId,
    transactionId: tx.id,
    partyId: tx.partyId ?? undefined,
    type: receiptType,
    amountPaisa: tx.amountPaisa,
    balanceBeforePaisa: tx.runningBalancePaisa ? tx.runningBalancePaisa + (isCredit ? tx.amountPaisa : -tx.amountPaisa) : null,
    balanceAfterPaisa: tx.runningBalancePaisa,
    issuedById: user.id,
    lines: [
      {
        description,
        quantity: tx.quantityMilli ? Math.round(tx.quantityMilli / 1000) : 1,
        unit: tx.unit ? tx.unit.toLowerCase() : "item",
        ratePaisa: tx.ratePaisa ?? tx.amountPaisa,
        amountPaisa: tx.amountPaisa,
      },
    ],
  });

  const baseUrl = process.env.NEXTAUTH_URL || "https://khata.kkgs.pk";
  const publicUrl = `${baseUrl}/r/${receiptResult.publicToken}`;
  const verifyUrl = `${baseUrl}/verify/${receiptResult.verificationCode}`;

  // Generate QR code data URL
  let qrCodeDataUrl = "";
  try {
    qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
      margin: 1,
      width: 140,
      color: { dark: "#1E293B", light: "#FFFFFF" },
    });
  } catch (err) {
    console.warn("Failed to generate receipt QR:", err);
  }

  // Attempt email delivery if recipientEmail provided
  if (recipientEmail && recipientEmail.includes("@")) {
    const shopSettings = tx.shop.settings;
    const emailProps = {
      shopName: shopSettings?.name || "KKGS",
      shopFullName: shopSettings?.fullName || "Kamran Karyana General Store",
      shopPhone: shopSettings?.phone,
      shopAddress: shopSettings?.address,
      receiptNumber: receiptResult.receiptNumber,
      receiptDateFormatted: new Date(tx.transactionDate).toLocaleString("en-PK", {
        timeZone: "Asia/Karachi",
        dateStyle: "medium",
        timeStyle: "short",
      }),
      receiptTypeTitle: isCredit ? "Payment Receipt" : "Udhaar Invoice",
      customerName: tx.party?.name || "Cash Customer",
      customerPhone: tx.party?.phone,
      customerKhataNumber: tx.party?.khataNumber || "CASH",
      lines: [
        {
          description,
          quantity: tx.quantityMilli ? Math.round(tx.quantityMilli / 1000) : 1,
          unit: tx.unit ? tx.unit.toLowerCase() : "item",
          rateFormatted: formatPaisa(tx.ratePaisa ?? tx.amountPaisa),
          amountFormatted: formatPaisa(tx.amountPaisa),
        },
      ],
      amountFormatted: formatPaisa(tx.amountPaisa),
      balanceBeforeFormatted: tx.runningBalancePaisa
        ? formatPaisa(tx.runningBalancePaisa + (isCredit ? tx.amountPaisa : -tx.amountPaisa))
        : null,
      balanceAfterFormatted: tx.runningBalancePaisa ? formatPaisa(tx.runningBalancePaisa) : null,
      publicReceiptUrl: publicUrl,
      verifyCode: receiptResult.verificationCode,
      qrCodeDataUrl,
      footerNote: isCredit
        ? "Thank you for clearing your udhaar promptly."
        : "Please verify and settle before the agreed due date.",
    };

    try {
      const html = await render(ReceiptEmail(emailProps));
      const text = renderReceiptPlainText(emailProps);
      const subject = `${emailProps.shopName} Receipt #${receiptResult.receiptNumber} - ${emailProps.amountFormatted}`;

      let deliveryStatus: ReceiptDeliveryStatus = ReceiptDeliveryStatus.SENT;
      let deliveryError: string | null = null;

      // Resend API
      if (process.env.RESEND_API_KEY) {
        const from = process.env.EMAIL_FROM || "KKGS Khata <receipts@kkgs.pk>";
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ from, to: [recipientEmail], subject, html, text }),
        });
        if (!res.ok) {
          deliveryStatus = ReceiptDeliveryStatus.FAILED;
          deliveryError = await res.text();
        }
      } else if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        // Nodemailer SMTP fallback
        try {
          const port = Number(process.env.SMTP_PORT || 465);
          const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || "smtp.gmail.com",
            port,
            secure: port === 465,
            auth: {
              user: process.env.SMTP_USER.trim(),
              pass: process.env.SMTP_PASS.replace(/\s+/g, ""),
            },
          });
          await transporter.sendMail({
            from: process.env.EMAIL_FROM || process.env.SMTP_USER,
            to: recipientEmail,
            subject,
            html,
            text,
          });
        } catch (err: unknown) {
          deliveryStatus = ReceiptDeliveryStatus.FAILED;
          deliveryError = err instanceof Error ? err.message : String(err);
        }
      } else {
        console.info(`[Receipt Email Preview] To=${recipientEmail} | Subject=${subject}\n${text}`);
      }

      // Record Delivery
      const maskedEmail = recipientEmail.replace(/(.{2})(.*)(@.*)/, "$1***$3");
      await prisma.receiptDelivery.create({
        data: {
          receiptId: receiptResult.receiptId,
          channel: "EMAIL",
          toAddressMasked: maskedEmail,
          status: deliveryStatus,
          error: deliveryError,
          sentAt: deliveryStatus === ReceiptDeliveryStatus.SENT ? new Date() : null,
        },
      });
    } catch (err) {
      console.warn("Failed to render or send receipt email:", err);
    }
  }

  return {
    ok: true,
    data: {
      receiptId: receiptResult.receiptId,
      receiptNumber: receiptResult.receiptNumber,
      publicUrl,
      verifyCode: receiptResult.verificationCode,
    },
  };
}

export async function getPublicReceiptData(token: string, ipAddress = "127.0.0.1", userAgent = "Unknown") {
  const publicTokenHash = sha256Hex(token);

  const receipt = await prisma.receipt.findUnique({
    where: { publicTokenHash },
    include: {
      shop: { include: { settings: true } },
      party: true,
      lines: true,
      transaction: true,
    },
  });

  if (!receipt) return null;

  // Record access log
  try {
    await prisma.receiptAccessLog.create({
      data: {
        receiptId: receipt.id,
        ipAddress: ipAddress.slice(0, 100),
        userAgent: userAgent.slice(0, 500),
      },
    });
  } catch (err) {
    console.warn("Failed to log receipt access:", err);
  }

  const shopSettings = receipt.shop.settings;
  const isCredit = receipt.type === "PAYMENT_RECEIVED" || receipt.type === "INSTALLMENT_PAYMENT";

  return {
    id: receipt.id,
    number: receipt.number,
    type: receipt.type,
    issuedAt: receipt.issuedAt.toISOString(),
    status: receipt.status,
    contentHash: receipt.contentHash,
    verificationCode: `KKGS-VER-${sha256Hex(receipt.number + receipt.amountPaisa.toString()).slice(0, 8).toUpperCase()}`,
    amountFormatted: formatPaisa(receipt.amountPaisa),
    balanceBeforeFormatted: receipt.balanceBeforePaisa ? formatPaisa(receipt.balanceBeforePaisa) : null,
    balanceAfterFormatted: receipt.balanceAfterPaisa ? formatPaisa(receipt.balanceAfterPaisa) : null,
    shop: {
      name: shopSettings?.name || "KKGS",
      fullName: shopSettings?.fullName || "Kamran Karyana General Store",
      phone: shopSettings?.phone || "+92-300-0000000",
      address: shopSettings?.address || "Pakistan",
      tagline: shopSettings?.tagline || "Digital Paper Ledger System",
    },
    party: receipt.party
      ? {
          name: receipt.party.name,
          phone: receipt.party.phone,
          khataNumber: receipt.party.khataNumber,
        }
      : null,
    lines: receipt.lines.map((line) => ({
      id: line.id,
      description: line.description,
      quantity: line.quantity,
      unit: line.unit,
      rateFormatted: formatPaisa(line.ratePaisa),
      amountFormatted: formatPaisa(line.amountPaisa),
    })),
    isCredit,
  };
}

export async function verifyReceiptByCodeAction(code: string) {
  const normalized = code.trim().toUpperCase();

  // Code format is KKGS-VER-XXXXXXXX
  const allReceipts = await prisma.receipt.findMany({
    take: 500,
    orderBy: { issuedAt: "desc" },
    include: {
      shop: { include: { settings: true } },
      party: true,
    },
  });

  const matching = allReceipts.find((r) => {
    const expected = `KKGS-VER-${sha256Hex(r.number + r.amountPaisa.toString()).slice(0, 8).toUpperCase()}`;
    return expected === normalized;
  });

  if (!matching) {
    return { ok: false, error: "Receipt verification code not found or invalid." };
  }

  return {
    ok: true,
    data: {
      receiptNumber: matching.number,
      shopName: matching.shop.settings?.fullName || "Kamran Karyana General Store",
      customerName: matching.party?.name || "Counter Customer",
      customerKhataNumber: matching.party?.khataNumber || "—",
      amountFormatted: formatPaisa(matching.amountPaisa),
      issuedAt: matching.issuedAt.toISOString(),
      status: matching.status,
      contentHash: matching.contentHash,
      isAuthentic: true,
    },
  };
}
