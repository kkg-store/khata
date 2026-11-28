import { formatPaisa } from "@/lib/money";

export interface ReminderContext {
  customerName: string;
  amountDuePaisa: bigint;
  dueDate?: Date | null;
  shopName: string;
  shopPhone: string;
  khataNumber: string;
  payLink?: string | null;
  installmentNumber?: number;
  totalInstallments?: number;
  chequeNumber?: string;
  bankName?: string;
}

export type ToneStage = "FRIENDLY" | "POLITE" | "FIRM" | "FINAL";

/**
 * Standard Urdu Nastaliq & English templates for Kamran Karyana General Store
 */
export const REMINDER_TEMPLATES: Record<
  ToneStage,
  { urdu: string; english: string; romanUrdu: string }
> = {
  FRIENDLY: {
    urdu: "السلام علیکم {customerName} صاحب! {shopName} سے آپ کے کھاتے کی کل واجب الادا رقم {amountDue} ہے۔ برائے مہربانی سہولت کے مطابق ادائیگی فرما دیں۔ جزاک اللہ!",
    english: "Assalam-o-Alaikum {customerName}! Your current outstanding balance at {shopName} is {amountDue}. Please clear it at your convenience. Thank you!",
    romanUrdu: "Assalam-o-Alaikum {customerName}! {shopName} se aap ka baqaya balance {amountDue} hai. Baraye meherbani adaigi farma dein. Shukriya!",
  },
  POLITE: {
    urdu: "محترم {customerName} صاحب! یاد دہانی برائے کھاتہ #{khataNumber}، آپ کے ذمہ {amountDue} واجب الادا ہے۔ برائے مہربانی دکان پر تشریف لا کر یا ایزی پیسہ/جاز کیش کے ذریعے ادائیگی مکمل فرما دیں۔ رابطہ: {shopPhone}",
    english: "Dear {customerName}! Reminder for Khata #{khataNumber}: Amount {amountDue} is due. Please settle via cash or Easypaisa/Jazzcash. Contact: {shopPhone}",
    romanUrdu: "Mohtaram {customerName}! Reminder for Khata #{khataNumber}: Aap ke zimma {amountDue} baqaya hai. Baraye meherbani jald adaigi farma dein.",
  },
  FIRM: {
    urdu: "محترم {customerName} صاحب! آپ کا ادھار {amountDue} کافی عرصے سے واجب الادا ہے۔ برائے مہربانی اگلے 3 دن کے اندر ادائیگی یقینی بنائیں تاکہ آپ کی کریڈٹ سہولت جاری رہ سکے۔ شکریہ، {shopName}",
    english: "Urgent Reminder: Your balance {amountDue} is overdue. Please settle within 3 days to maintain your store credit line. {shopName}",
    romanUrdu: "Zaroori Reminder: Aap ka udhaar {amountDue} kaafi din se pending hai. Meherbani farma kar 3 din mein clear karein. {shopName}",
  },
  FINAL: {
    urdu: "حتمی نوٹس: {customerName} صاحب! بار بار یاد دہانی کے باوجود آپ کا بقایا ادھار {amountDue} ادا نہیں کیا گیا۔ برائے مہربانی آج ہی دکان پر رابطہ کریں ورنہ آپ کا کھاتہ بند کر دیا جائے گا۔ {shopName} ({shopPhone})",
    english: "Final Notice: Despite multiple reminders, your balance {amountDue} remains unpaid. Please contact {shopName} ({shopPhone}) immediately to avoid account suspension.",
    romanUrdu: "Final Notice: Baar baar reminder k bawajood aap ka {amountDue} pending hai. Baraye meherbani foran shop pe rabta karein. {shopName}",
  },
};

/**
 * Renders reminder text with replaced placeholders
 */
export function renderReminderMessage(
  templateText: string,
  ctx: ReminderContext
): string {
  const formattedAmount = formatPaisa(ctx.amountDuePaisa);
  const formattedDate = ctx.dueDate
    ? new Date(ctx.dueDate).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return templateText
    .replace(/{customerName}/g, ctx.customerName)
    .replace(/{amountDue}/g, formattedAmount)
    .replace(/{dueDate}/g, formattedDate)
    .replace(/{shopName}/g, ctx.shopName)
    .replace(/{shopPhone}/g, ctx.shopPhone)
    .replace(/{khataNumber}/g, ctx.khataNumber)
    .replace(/{payLink}/g, ctx.payLink || "")
    .replace(/{chequeNumber}/g, ctx.chequeNumber || "")
    .replace(/{bankName}/g, ctx.bankName || "");
}

/**
 * Builds direct WhatsApp URL with URL-encoded text
 */
export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, "");
  const formattedPhone = digits.startsWith("0") ? "92" + digits.slice(1) : digits;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * Determines appropriate tone stage based on days overdue
 */
export function getToneStageByOverdueDays(daysOverdue: number): ToneStage {
  if (daysOverdue <= 7) return "FRIENDLY";
  if (daysOverdue <= 21) return "POLITE";
  if (daysOverdue <= 45) return "FIRM";
  return "FINAL";
}
