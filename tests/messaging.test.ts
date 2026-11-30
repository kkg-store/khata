import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { render } from "@react-email/render";

// Receipts Engine
import {
  computeReceiptCanonicalPayload,
  computeLedgerReceiptSeal,
  formatVerificationCode,
  formatThermalSlip,
  CanonicalReceiptData,
} from "../src/lib/receipts/canonical";
import { generateReceiptPdfHtml } from "../src/server/receipts/pdf";
import { ReceiptType, ReceiptStatus } from "../src/generated/prisma/enums";

// Reminders & Quiet Hours Engine
import {
  isNightQuietHour,
  isFridayJummaPause,
  isPrayerWindow,
  canSendNotificationNow,
  DEFAULT_QUIET_HOURS,
} from "../src/lib/reminders/quiet-hours";
import {
  computeReminderIdempotencyKey,
  determineReminderStage,
} from "../src/server/reminders/planner";
import { getRetryDelayMinutes } from "../src/server/reminders/dispatcher";

// Email & Webhook
import { ReceiptEmail, renderReceiptPlainText } from "../src/emails/ReceiptEmail";
import { NewDeviceAlertEmail, renderNewDeviceAlertPlainText } from "../src/emails/NewDeviceAlertEmail";
import { ReminderEmail, renderReminderPlainText } from "../src/emails/ReminderEmail";
import { verifySvixSignature } from "../src/app/api/webhooks/resend/route";

// =========================================================================
// 1. Receipts Engine: Canonical Hashing, Seals & Numbering
// =========================================================================

test("Receipts Engine: canonical payload is deterministic and tamper-evident", () => {
  const sampleReceipt = {
    number: "KKGS-2026-000142",
    shopId: "shop_test_123",
    partyId: "party_test_456",
    issuedAt: new Date("2026-11-30T10:00:00.000Z"),
    amountPaisa: 500000n, // Rs 5,000.00
    balanceBeforePaisa: 1500000n, // Rs 15,000.00
    balanceAfterPaisa: 1000000n, // Rs 10,000.00
    lines: [
      {
        description: "Payment Received / Udhaar Wapsi",
        quantity: 1,
        unit: "entry",
        ratePaisa: 500000n,
        amountPaisa: 500000n,
      },
    ],
  };

  const payload1 = computeReceiptCanonicalPayload(sampleReceipt);
  const payload2 = computeReceiptCanonicalPayload(sampleReceipt);
  assert.equal(payload1, payload2, "Canonical JSON string must be deterministic");

  const hash1 = crypto.createHash("sha256").update(payload1).digest("hex");
  const hash2 = crypto.createHash("sha256").update(payload2).digest("hex");
  assert.equal(hash1, hash2, "Content hashes must match exactly");

  // Tamper check: alter amount by 1 paisa
  const tamperedReceipt = {
    ...sampleReceipt,
    amountPaisa: 500001n,
  };
  const tamperedPayload = computeReceiptCanonicalPayload(tamperedReceipt);
  const tamperedHash = crypto.createHash("sha256").update(tamperedPayload).digest("hex");
  assert.notEqual(hash1, tamperedHash, "Hash must detect any balance alteration");
});

test("Receipts Engine: cryptographic seal tied to ledger entry hash", () => {
  const shopId = "shop_test_123";
  const receiptNumber = "KKGS-2026-000142";
  const amountPaisa = 500000n;
  const entryHash = "a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90";

  const seal = computeLedgerReceiptSeal(shopId, receiptNumber, amountPaisa, entryHash);
  assert.equal(typeof seal, "string");
  assert.equal(seal.length, 64, "SHA-256 seal must be 64 hex characters");

  // Changing entryHash alters seal
  const alteredSeal = computeLedgerReceiptSeal(shopId, receiptNumber, amountPaisa, "altered_entry_hash");
  assert.notEqual(seal, alteredSeal);
});

test("Receipts Engine: verification code formatting (KKGS-VER-XXXXXXXX)", () => {
  const code = formatVerificationCode("KKGS-2026-000142", 500000n);
  assert.match(code, /^KKGS-VER-[0-9A-F]{8}$/, "Verification code must match standard format");
});

// =========================================================================
// 2. Receipts Engine: ESC/POS Thermal Slip Formatting
// =========================================================================

test("Receipts Engine: ESC/POS thermal slip formatting (32-col & 48-col)", () => {
  const canonicalData: CanonicalReceiptData = {
    id: "rct_test_1",
    number: "KKGS-2026-000142",
    shopId: "shop_1",
    partyId: "party_1",
    type: ReceiptType.PAYMENT_RECEIVED,
    status: ReceiptStatus.ISSUED,
    issuedAt: new Date("2026-11-30T10:15:00.000Z"),
    issuedAtFormatted: "30-Nov-2026 10:15 AM",
    amountPaisa: 100000n,
    amountFormatted: "Rs 1,000.00",
    amountInUrduWords: "ایک ہزار روپے",
    balanceBeforePaisa: 250000n,
    balanceBeforeFormatted: "Rs 2,500.00",
    balanceAfterPaisa: 150000n,
    balanceAfterFormatted: "Rs 1,500.00",
    contentHash: "hash123",
    verificationCode: "KKGS-VER-A1B2C3D4",
    publicTokenHash: "tokhash123",
    expiresAt: new Date(Date.now() + 86400000),
    lines: [
      {
        description: "Sugar",
        quantity: 2,
        unit: "kg",
        ratePaisa: 16000n,
        amountPaisa: 32000n,
        rateFormatted: "Rs 160.00",
        amountFormatted: "Rs 320.00",
      },
      {
        description: "Cooking Oil",
        quantity: 1,
        unit: "ltr",
        ratePaisa: 45000n,
        amountPaisa: 45000n,
        rateFormatted: "Rs 450.00",
        amountFormatted: "Rs 450.00",
      },
    ],
    shop: {
      id: "shop_1",
      name: "KKGS",
      fullName: "Kamran Karyana General Store",
      phone: "+92 300 1234567",
      address: "Main Bazaar, Daska",
    },
    customer: {
      id: "party_1",
      name: "Ahmed Ali",
      khataNumber: "C-0042",
      phone: "0300-1234567",
    },
  };

  const slip32 = formatThermalSlip(canonicalData, { width: 32 });
  assert.ok(slip32.includes("KAMRAN KARYANA GENERAL STORE"), "Must contain store name");
  assert.ok(slip32.includes("KKGS-2026-000142"), "Must contain receipt number");
  assert.ok(slip32.includes("Ahmed Ali"), "Must contain customer name");
  assert.ok(slip32.includes("خریداری کا شکریہ!"), "Must contain Urdu closing");
  assert.ok(slip32.includes("KKGS-VER-A1B2C3D4"), "Must contain verification code");

  const slip48 = formatThermalSlip(canonicalData, { width: 48 });
  assert.ok(slip48.includes("KAMRAN KARYANA GENERAL STORE"));
});

// =========================================================================
// 3. Reminders Engine: Quiet Hours & Islamic Prayer Times Protection
// =========================================================================

test("Quiet Hours: blocks notifications between 21:00 and 09:00 Asia/Karachi", () => {
  // 11:00 PM Karachi (UTC 18:00) -> Night quiet hour
  const nightDateUtc = new Date("2026-11-30T18:00:00.000Z");
  assert.equal(isNightQuietHour(nightDateUtc, DEFAULT_QUIET_HOURS), true);

  const nightCheck = canSendNotificationNow(nightDateUtc, DEFAULT_QUIET_HOURS);
  assert.equal(nightCheck.allowed, false);
  assert.match(nightCheck.reason || "", /QUIET_HOURS/);

  // 10:30 AM Karachi (UTC 05:30) -> Daytime permitted hour (non-prayer)
  const daytimeUtc = new Date("2026-11-30T05:30:00.000Z");
  assert.equal(isNightQuietHour(daytimeUtc, DEFAULT_QUIET_HOURS), false);
  const dayCheck = canSendNotificationNow(daytimeUtc, DEFAULT_QUIET_HOURS);
  assert.equal(dayCheck.allowed, true);
});

test("Quiet Hours: blocks notifications during Friday Jumma Congregational Prayer (12:30 - 14:30 PKT)", () => {
  // 2026-11-27 is a Friday.
  // 13:00 PKT (08:00 UTC) is during Jumma prayer
  const jummaFridayUtc = new Date("2026-11-27T08:00:00.000Z");
  assert.equal(isFridayJummaPause(jummaFridayUtc), true);

  const check = canSendNotificationNow(jummaFridayUtc, DEFAULT_QUIET_HOURS);
  assert.equal(check.allowed, false);
  assert.match(check.reason || "", /FRIDAY_JUMMA_PAUSE/);

  // Thursday 13:00 PKT (2026-11-26T08:00:00Z) is NOT Jumma pause (though Dhuhr prayer may apply)
  const thursdayUtc = new Date("2026-11-26T08:00:00.000Z");
  assert.equal(isFridayJummaPause(thursdayUtc), false);
});

test("Quiet Hours: pauses during Islamic Prayer Windows", () => {
  // Maghrib: ~18:30 PKT (13:30 UTC)
  const maghribUtc = new Date("2026-11-30T13:30:00.000Z");
  const prayer = isPrayerWindow(maghribUtc);
  assert.equal(prayer.isPrayer, true);
  assert.equal(prayer.prayerName, "Maghrib");

  const check = canSendNotificationNow(maghribUtc, DEFAULT_QUIET_HOURS);
  assert.equal(check.allowed, false);
  assert.match(check.reason || "", /ISLAMIC_PRAYER_WINDOW/);
});

// =========================================================================
// 4. Reminders Engine: Idempotency Keys & Stage Progression
// =========================================================================

test("Reminders Engine: deterministic idempotency key prevents duplicate dispatches", () => {
  const partyId = "party_customer_99";
  const ruleCode = "OVERDUE_STAGE_2_POLITE";
  const dueDateStr = "2026-11-30";
  const stage = "STAGE_2_POLITE";

  const key1 = computeReminderIdempotencyKey(partyId, ruleCode, dueDateStr, stage);
  const key2 = computeReminderIdempotencyKey(partyId, ruleCode, dueDateStr, stage);
  assert.equal(key1, key2, "Idempotency key must be completely deterministic");
  assert.equal(key1.length, 64, "Key should be SHA-256 hash");

  // Changing date changes key
  const keyDifferentDay = computeReminderIdempotencyKey(partyId, ruleCode, "2026-12-01", stage);
  assert.notEqual(key1, keyDifferentDay);
});

test("Reminders Engine: stage determination based on overdue duration", () => {
  assert.equal(determineReminderStage(3), "STAGE_1_FRIENDLY");
  assert.equal(determineReminderStage(7), "STAGE_1_FRIENDLY");
  assert.equal(determineReminderStage(14), "STAGE_2_POLITE");
  assert.equal(determineReminderStage(21), "STAGE_2_POLITE");
  assert.equal(determineReminderStage(30), "STAGE_3_FIRM");
  assert.equal(determineReminderStage(45), "STAGE_3_FIRM");
  assert.equal(determineReminderStage(60), "STAGE_4_FINAL");
});

test("Reminders Engine: exponential retry backoff schedule & dead letter transition", () => {
  assert.equal(getRetryDelayMinutes(1), 5, "Attempt 1 retry in 5 minutes");
  assert.equal(getRetryDelayMinutes(2), 15, "Attempt 2 retry in 15 minutes");
  assert.equal(getRetryDelayMinutes(3), 60, "Attempt 3 retry in 60 minutes");
  assert.equal(getRetryDelayMinutes(4), 240, "Attempt 4 retry in 240 minutes");
  assert.equal(getRetryDelayMinutes(5), null, "Attempt 5 triggers DEAD_LETTER");
});

// =========================================================================
// 5. Resend Webhook: Svix Signature Verification
// =========================================================================

test("Resend Webhook: Svix HMAC SHA-256 signature verification", () => {
  const secretKeyBytes = crypto.randomBytes(32);
  const secret = `whsec_${secretKeyBytes.toString("base64")}`;

  const payload = JSON.stringify({
    type: "email.delivered",
    created_at: new Date().toISOString(),
    data: {
      email_id: "msg_test_12345",
      to: ["customer@example.com"],
    },
  });

  const svixId = "msg_svix_test_001";
  const svixTimestamp = Math.floor(Date.now() / 1000).toString();

  const signedContent = `${svixId}.${svixTimestamp}.${payload}`;
  const sigValue = crypto
    .createHmac("sha256", secretKeyBytes)
    .update(signedContent)
    .digest("base64");
  const svixSignature = `v1,${sigValue}`;

  // Valid signature
  const isValid = verifySvixSignature(
    payload,
    { id: svixId, timestamp: svixTimestamp, signature: svixSignature },
    secret
  );
  assert.equal(isValid, true, "Signature verification must succeed for legitimate webhook");

  // Tampered payload
  const isTamperedValid = verifySvixSignature(
    payload + "tampered",
    { id: svixId, timestamp: svixTimestamp, signature: svixSignature },
    secret
  );
  assert.equal(isTamperedValid, false, "Signature verification must reject tampered body");

  // Expired timestamp (> 300 seconds)
  const expiredTimestamp = (Math.floor(Date.now() / 1000) - 400).toString();
  const isExpiredValid = verifySvixSignature(
    payload,
    { id: svixId, timestamp: expiredTimestamp, signature: svixSignature },
    secret
  );
  assert.equal(isExpiredValid, false, "Must reject timestamp outside 5-minute tolerance window");
});

// =========================================================================
// 6. React Email Templates: Rendering & Accessibility
// =========================================================================

test("React Email: ReceiptEmail renders English, Urdu, and Bilingual layouts without error", async () => {
  const props = {
    shopName: "KKGS",
    shopFullName: "Kamran Karyana General Store",
    shopPhone: "+92 300 1234567",
    shopAddress: "Main Bazaar, Daska",
    receiptNumber: "KKGS-2026-000142",
    receiptDateFormatted: "30 Nov 2026, 10:15 AM",
    receiptTypeTitle: "Payment Receipt",
    receiptTypeUrduTitle: "ادائیگی کی رسید",
    customerName: "Muhammad Ali",
    customerUrduName: "محمد علی",
    customerKhataNumber: "K-0104",
    amountFormatted: "Rs 5,000.00",
    amountInWords: "پانچ ہزار روپے",
    balanceBeforeFormatted: "Rs 15,000.00",
    balanceAfterFormatted: "Rs 10,000.00",
    publicReceiptUrl: "https://khata.kkgs.pk/r/test-token",
    verifyCode: "KKGS-VER-A1B2C3D4",
  };

  // Bilingual
  const bilingualHtml = await render(ReceiptEmail({ ...props, layout: "BILINGUAL" }));
  assert.ok(bilingualHtml.includes("KKGS-2026-000142"));
  assert.ok(bilingualHtml.includes("Payment Receipt"));
  assert.ok(bilingualHtml.includes("ادائیگی کی رسید"));
  assert.ok(bilingualHtml.includes("Rs 5,000.00"));

  // Urdu
  const urduHtml = await render(ReceiptEmail({ ...props, layout: "UR" }));
  assert.ok(urduHtml.includes('dir="rtl"'));
  assert.ok(urduHtml.includes("محمد علی"));

  // Plain Text
  const plainText = renderReceiptPlainText(props);
  assert.ok(plainText.includes("KKGS-2026-000142"));
  assert.ok(plainText.includes("Rs 5,000.00"));
});

test("React Email: NewDeviceAlertEmail renders without error", async () => {
  const props = {
    userName: "Owner",
    userEmail: "owner@kkgs.pk",
    ipAddress: "182.185.120.45",
    deviceType: "Android Phone",
    browser: "Chrome Mobile 124",
    loginTimeFormatted: "30 Nov 2026, 11:20 AM PKT",
    approxLocation: "Lahore, Pakistan",
    securitySettingsUrl: "https://khata.kkgs.pk/settings/security",
    resetPasswordUrl: "https://khata.kkgs.pk/reset-password",
  };

  const html = await render(NewDeviceAlertEmail(props));
  assert.ok(html.includes("New Device Sign-in Detected"));
  assert.ok(html.includes("182.185.120.45"));
  assert.ok(html.includes("owner@kkgs.pk"));

  const plainText = renderNewDeviceAlertPlainText(props);
  assert.ok(plainText.includes("182.185.120.45"));
});

test("React Email: ReminderEmail renders across all 4 tone stages without error", async () => {
  const stages = ["STAGE_1_FRIENDLY", "STAGE_2_POLITE", "STAGE_3_FIRM", "STAGE_4_FINAL"] as const;

  for (const stage of stages) {
    const html = await render(
      ReminderEmail({
        customerName: "Tariq Mahmood",
        khataNumber: "K-0250",
        amountFormatted: "Rs 12,400.00",
        stage,
      })
    );
    assert.ok(html.includes("Tariq Mahmood"));
    assert.ok(html.includes("Rs 12,400.00"));
  }

  const plainText = renderReminderPlainText({
    customerName: "Tariq Mahmood",
    amountFormatted: "Rs 12,400.00",
  });
  assert.ok(plainText.includes("Tariq Mahmood"));
});

// =========================================================================
// 7. PDF Standalone Generator: Urdu Font Shaping & Print Media
// =========================================================================

test("PDF Generator: generates complete standalone HTML with embedded fonts and RTL styles", () => {
  const canonicalData: CanonicalReceiptData = {
    id: "rct_test_2",
    number: "KKGS-2026-000999",
    shopId: "shop_1",
    partyId: "party_1",
    type: ReceiptType.PAYMENT_RECEIVED,
    status: ReceiptStatus.ISSUED,
    issuedAt: new Date("2026-11-30T10:15:00.000Z"),
    issuedAtFormatted: "30-Nov-2026 10:15 AM",
    amountPaisa: 250000n,
    amountFormatted: "Rs 2,500.00",
    amountInUrduWords: "پچیس سو روپے",
    balanceBeforePaisa: 500000n,
    balanceBeforeFormatted: "Rs 5,000.00",
    balanceAfterPaisa: 250000n,
    balanceAfterFormatted: "Rs 2,500.00",
    contentHash: "content_hash_hex_string_12345",
    verificationCode: "KKGS-VER-99887766",
    publicTokenHash: "tokhash999",
    expiresAt: new Date(Date.now() + 86400000),
    lines: [
      {
        description: "Payment Received",
        quantity: 1,
        unit: "entry",
        ratePaisa: 250000n,
        amountPaisa: 250000n,
        rateFormatted: "Rs 2,500.00",
        amountFormatted: "Rs 2,500.00",
      },
    ],
    shop: {
      id: "shop_1",
      name: "KKGS",
      fullName: "Kamran Karyana General Store",
      phone: "+92 300 1234567",
      address: "Main Bazaar, Daska",
    },
    customer: {
      id: "party_1",
      name: "Baber Azam",
      khataNumber: "C-0150",
    },
  };

  const html = generateReceiptPdfHtml(canonicalData);
  assert.ok(html.includes("<!DOCTYPE html>"), "Must be full valid HTML document");
  assert.ok(html.includes("Noto Nastaliq Urdu"), "Must include Noto Nastaliq Urdu font");
  assert.ok(html.includes("Noto Naskh Arabic"), "Must include Noto Naskh Arabic font");
  assert.ok(html.includes("KKGS-2026-000999"), "Must include receipt number");
  assert.ok(html.includes("پچیس سو روپے"), "Must include Urdu amount in words");
  assert.ok(html.includes("@media print"), "Must include print media stylesheet");
  assert.ok(html.includes("#F6F7F6"), "Must use paper palette background");
  assert.ok(html.includes("#2C423F"), "Must use Pine accent");
});
