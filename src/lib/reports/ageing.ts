import { formatPaisa } from "@/lib/money";

export interface AgeingPartyItem {
  id: string;
  name: string;
  urduName: string | null;
  khataNumber: string;
  phone: string | null;
  whatsappPhone: string | null;
  balancePaisa: bigint;
  daysOldestPending: number;
  bucket: "0_30" | "31_60" | "61_90" | "90_PLUS";
  riskLevel: "LOW" | "NORMAL" | "HIGH" | "BLOCKED";
  whatsappReminderUrl: string | null;
}

export interface AgeingBucketsReport {
  summary: {
    total0_30Paisa: bigint;
    total31_60Paisa: bigint;
    total61_90Paisa: bigint;
    total90PlusPaisa: bigint;
    grandTotalReceivablePaisa: bigint;
  };
  formattedSummary: {
    total0_30: string;
    total31_60: string;
    total61_90: string;
    total90Plus: string;
    grandTotalReceivable: string;
  };
  parties: AgeingPartyItem[];
}

export function buildAgeingReport(params: {
  parties: Array<{
    id: string;
    name: string;
    urduName?: string | null;
    khataNumber: string;
    phone?: string | null;
    whatsappPhone?: string | null;
    balancePaisa: bigint;
    oldestUnpaidDate?: Date | null;
    createdAt: Date;
    riskLevel: "LOW" | "NORMAL" | "HIGH" | "BLOCKED";
  }>;
  shopName: string;
}): AgeingBucketsReport {
  const { parties, shopName } = params;
  const now = Date.now();

  let total0_30 = 0n;
  let total31_60 = 0n;
  let total61_90 = 0n;
  let total90Plus = 0n;
  let grandTotal = 0n;

  const resultParties: AgeingPartyItem[] = [];

  for (const p of parties) {
    if (p.balancePaisa <= 0n) continue; // Only parties who owe money

    const refDate = p.oldestUnpaidDate ?? p.createdAt;
    const ageDays = Math.max(0, Math.floor((now - refDate.getTime()) / (1000 * 60 * 60 * 24)));

    let bucket: "0_30" | "31_60" | "61_90" | "90_PLUS";
    if (ageDays <= 30) {
      bucket = "0_30";
      total0_30 += p.balancePaisa;
    } else if (ageDays <= 60) {
      bucket = "31_60";
      total31_60 += p.balancePaisa;
    } else if (ageDays <= 90) {
      bucket = "61_90";
      total61_90 += p.balancePaisa;
    } else {
      bucket = "90_PLUS";
      total90Plus += p.balancePaisa;
    }
    grandTotal += p.balancePaisa;

    // Generate WhatsApp reminder link
    let whatsappReminderUrl: string | null = null;
    const phoneNum = p.whatsappPhone || (p.phone ? p.phone.replace(/\D/g, "") : null);
    if (phoneNum) {
      const formattedNum = phoneNum.startsWith("0") ? "92" + phoneNum.slice(1) : phoneNum;
      const formattedBal = formatPaisa(p.balancePaisa);
      const text = encodeURIComponent(
        `السلام علیکم ${p.name} صاحب! ${shopName} سے آپ کا بقایا ادھار ${formattedBal} واجب الادا ہے۔ برائے مہربانی تشریف لا کر یا ایزی پیسہ کے ذریعے جلد ادائیگی فرما دیں۔ شکریہ!`
      );
      whatsappReminderUrl = `https://wa.me/${formattedNum}?text=${text}`;
    }

    resultParties.push({
      id: p.id,
      name: p.name,
      urduName: p.urduName ?? null,
      khataNumber: p.khataNumber,
      phone: p.phone ?? null,
      whatsappPhone: p.whatsappPhone ?? null,
      balancePaisa: p.balancePaisa,
      daysOldestPending: ageDays,
      bucket,
      riskLevel: p.riskLevel,
      whatsappReminderUrl,
    });
  }

  // Sort by age days descending (most overdue first)
  resultParties.sort((a, b) => b.daysOldestPending - a.daysOldestPending);

  return {
    summary: {
      total0_30Paisa: total0_30,
      total31_60Paisa: total31_60,
      total61_90Paisa: total61_90,
      total90PlusPaisa: total90Plus,
      grandTotalReceivablePaisa: grandTotal,
    },
    formattedSummary: {
      total0_30: formatPaisa(total0_30),
      total31_60: formatPaisa(total31_60),
      total61_90: formatPaisa(total61_90),
      total90Plus: formatPaisa(total90Plus),
      grandTotalReceivable: formatPaisa(grandTotal),
    },
    parties: resultParties,
  };
}
