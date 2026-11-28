import { strict as assert } from "node:assert";
import {
  renderReminderMessage,
  buildWhatsAppUrl,
  getToneStageByOverdueDays,
} from "../src/lib/reminders/engine";
import {
  canSendNotificationNow,
  isNightQuietHour,
} from "../src/lib/reminders/quiet-hours";
import { computeInstallmentSchedule } from "../src/lib/reminders/installments";

console.log("=== RUNNING PHASE 5 UNIT TESTS ===");

// 1. Template Rendering & Placeholders
console.log("1. Testing Template Rendering...");
const template = "محترم {customerName} صاحب! {shopName} سے آپ کے کھاتے کی کل واجب الادا رقم {amountDue} ہے۔ کھاتہ #{khataNumber}";
const rendered = renderReminderMessage(template, {
  customerName: "چوہدری بشیر",
  amountDuePaisa: 450000n, // PKR 4,500
  shopName: "کامران کریانہ",
  shopPhone: "03001234567",
  khataNumber: "108",
});

assert.ok(rendered.includes("چوہدری بشیر"), "Must contain customer name");
assert.ok(rendered.includes("کامران کریانہ"), "Must contain shop name");
assert.ok(rendered.includes("Rs 4,500"), "Must contain formatted paisa amount");
assert.ok(rendered.includes("108"), "Must contain khata number");
console.log("✓ Template rendering passed.");

// 2. WhatsApp URL Generator
console.log("2. Testing WhatsApp URL Builder...");
const waUrl = buildWhatsAppUrl("0300-1234567", "السلام علیکم!");
assert.ok(waUrl.startsWith("https://wa.me/923001234567?text="));
assert.ok(waUrl.includes(encodeURIComponent("السلام علیکم!")));
console.log("✓ WhatsApp URL builder passed.");

// 3. Overdue Tone Stages
console.log("3. Testing Tone Stages...");
assert.equal(getToneStageByOverdueDays(5), "FRIENDLY");
assert.equal(getToneStageByOverdueDays(15), "POLITE");
assert.equal(getToneStageByOverdueDays(35), "FIRM");
assert.equal(getToneStageByOverdueDays(60), "FINAL");
console.log("✓ Overdue tone stages passed.");

// 4. Quiet Hours & Prayer Time Evaluation
console.log("4. Testing Quiet Hours & Prayer Windows (Asia/Karachi)...");
// 11:00 PM Karachi is 18:00 UTC
const nightTimeUTC = new Date("2026-11-27T18:00:00Z"); // 18:00 UTC = 23:00 PKT (Night quiet)
assert.equal(isNightQuietHour(nightTimeUTC), true, "11 PM PKT must be quiet hours");

// 10:00 AM Karachi is 05:00 UTC
const dayTimeUTC = new Date("2026-11-27T05:00:00Z"); // 05:00 UTC = 10:00 PKT (Daytime allowed)
assert.equal(isNightQuietHour(dayTimeUTC), false, "10 AM PKT must not be night quiet hours");

// Check canSendNotificationNow
const nightResult = canSendNotificationNow(nightTimeUTC);
assert.equal(nightResult.allowed, false);
console.log("✓ Quiet hours passed.");

// 5. Installment Integer Distribution & Remainder
console.log("5. Testing Installment Schedule Math...");
// Total PKR 10,000 (1,000,000 paisa), Down Payment PKR 1,000 (100,000 paisa)
// Remaining: 900,000 paisa across 3 installments
const plan3 = computeInstallmentSchedule({
  totalAmountPaisa: 1000000n,
  downPaymentPaisa: 100000n,
  installmentCount: 3,
  startDate: new Date("2026-12-01"),
});

assert.equal(plan3.remainingPaisa, 900000n);
assert.equal(plan3.installments.length, 3);
assert.equal(plan3.installments[0].amountPaisa, 300000n);
assert.equal(plan3.installments[1].amountPaisa, 300000n);
assert.equal(plan3.installments[2].amountPaisa, 300000n);

// Test uneven division: PKR 1,000 (100,000 paisa) across 3 installments
// 100,000 / 3 = 33,333 with remainder 1
// Installment 1: 33,333 paisa
// Installment 2: 33,333 paisa
// Installment 3: 33,334 paisa
const unevenPlan = computeInstallmentSchedule({
  totalAmountPaisa: 100000n,
  downPaymentPaisa: 0n,
  installmentCount: 3,
  startDate: new Date("2026-12-01"),
});

assert.equal(unevenPlan.installments[0].amountPaisa, 33333n);
assert.equal(unevenPlan.installments[1].amountPaisa, 33333n);
assert.equal(unevenPlan.installments[2].amountPaisa, 33334n);
// Total must match exact sum
const sum =
  unevenPlan.installments[0].amountPaisa +
  unevenPlan.installments[1].amountPaisa +
  unevenPlan.installments[2].amountPaisa;
assert.equal(sum, 100000n, "Sum of all installments must equal total remaining without loss of 1 paisa");
console.log("✓ Installment integer math passed.");

console.log("\n ALL PHASE 5 UNIT TESTS COMPLETED SUCCESSFULLY!");
