import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { ReceiptDeliveryStatus } from "@/generated/prisma/enums";

/**
 * Verifies standard Svix webhook signature using Node.js crypto
 */
export function verifySvixSignature(
  payload: string,
  headers: { id: string | null; timestamp: string | null; signature: string | null },
  secret: string
): boolean {
  if (!headers.id || !headers.timestamp || !headers.signature) {
    return false;
  }

  // Verify timestamp within 5 minutes (300 seconds)
  const timestampNum = parseInt(headers.timestamp, 10);
  if (isNaN(timestampNum)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestampNum) > 300) {
    return false;
  }

  // Derive key: Svix secrets are base64-encoded after "whsec_"
  let key: Buffer;
  if (secret.startsWith("whsec_")) {
    key = Buffer.from(secret.slice(6), "base64");
  } else {
    key = Buffer.from(secret, "utf-8");
  }

  const signedContent = `${headers.id}.${headers.timestamp}.${payload}`;
  const computedHash = crypto
    .createHmac("sha256", key)
    .update(signedContent)
    .digest("base64");

  // Signatures header may contain multiple space-separated signatures (e.g. "v1,sig1 v1,sig2")
  const signatures = headers.signature.split(" ");
  for (const sig of signatures) {
    const [version, signatureValue] = sig.split(",");
    if (version === "v1" && signatureValue) {
      const a = Buffer.from(signatureValue);
      const b = Buffer.from(computedHash);
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        return true;
      }
    }
  }

  return false;
}

export async function POST(req: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;

  if (!secret) {
    console.error("CRITICAL: RESEND_WEBHOOK_SECRET is not configured");
    return NextResponse.json(
      { error: "Webhook verification unavailable" },
      { status: 500 }
    );
  }

  const rawBody = await req.text();
  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");

  const isValid = verifySvixSignature(
    rawBody,
    { id: svixId, timestamp: svixTimestamp, signature: svixSignature },
    secret
  );
  if (!isValid) {
    return NextResponse.json(
      { error: "INVALID_SIGNATURE: Svix cryptographic check failed" },
      { status: 401 }
    );
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch (err) {
    return NextResponse.json({ error: "INVALID_JSON_BODY" }, { status: 400 });
  }

  const eventType: string = event.type || "";
  const eventData = event.data || {};
  const emailId: string | undefined = eventData.email_id || eventData.id;
  const toAddresses: string[] = Array.isArray(eventData.to) ? eventData.to : [];
  const primaryTo = toAddresses[0]?.trim().toLowerCase();

  try {
    // 1. email.delivered
    if (eventType === "email.delivered") {
      if (emailId) {
        await prisma.receiptDelivery.updateMany({
          where: { providerMessageId: emailId },
          data: {
            status: ReceiptDeliveryStatus.DELIVERED,
            deliveredAt: new Date(),
          },
        });
      }
    }

    // 2. email.bounced
    else if (eventType === "email.bounced") {
      if (emailId) {
        await prisma.receiptDelivery.updateMany({
          where: { providerMessageId: emailId },
          data: {
            status: ReceiptDeliveryStatus.BOUNCED,
            bouncedAt: new Date(),
            error: eventData.bounce?.message || "BOUNCED",
          },
        });
      }

      if (primaryTo) {
        await prisma.emailSuppression.upsert({
          where: { email: primaryTo },
          create: { email: primaryTo, reason: "BOUNCED" },
          update: { reason: "BOUNCED" },
        });
      }
    }

    // 3. email.complained
    else if (eventType === "email.complained") {
      if (emailId) {
        await prisma.receiptDelivery.updateMany({
          where: { providerMessageId: emailId },
          data: {
            status: ReceiptDeliveryStatus.BOUNCED,
            bouncedAt: new Date(),
            error: "COMPLAINED_SPAM",
          },
        });
      }

      if (primaryTo) {
        await prisma.emailSuppression.upsert({
          where: { email: primaryTo },
          create: { email: primaryTo, reason: "COMPLAINED" },
          update: { reason: "COMPLAINED" },
        });

        // Opt out customer from further emails
        await prisma.partyEmail.updateMany({
          where: { email: primaryTo },
          data: { optedOutAt: new Date() },
        });
      }
    }

    return NextResponse.json({ received: true, event: eventType });
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : String(err);
    console.error("[Resend Webhook Handler Error]:", error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
