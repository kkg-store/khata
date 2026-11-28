export type ParsedIntent =
  | "ADD_UDHAAR"
  | "ADD_PAYMENT"
  | "QUERY_BALANCE"
  | "QUERY_SALES"
  | "UNKNOWN";

export interface ParsedVoiceCommand {
  rawTranscript: string;
  intent: ParsedIntent;
  partyName: string | null;
  amountPaisa: bigint | null;
  amountPkr: number | null;
  itemNote: string | null;
  quantityMilli: number | null;
  unit: string | null;
  confidence: number;
  clarificationMessageUrdu: string;
}

// Convert Urdu / Arabic numerals (۰۱۲۳۴۵۶۷۸۹) to standard digits (0123456789)
export function normalizeNumerals(text: string): string {
  const urduDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  let res = text;
  for (let i = 0; i < 10; i++) {
    res = res.replaceAll(urduDigits[i], i.toString());
  }
  return res;
}

export function parseUrduVoiceCommand(transcript: string): ParsedVoiceCommand {
  const normalized = normalizeNumerals(transcript.trim().toLowerCase());

  // 1. Check for Sales Query ("آج کی کل فروخت کتنی ہے" / "aaj ki sale kitni hui")
  if (
    normalized.includes("فروخت") ||
    normalized.includes("سیل") ||
    normalized.includes("sale") ||
    normalized.includes("farokht")
  ) {
    if (normalized.includes("کتن") || normalized.includes("kitn") || normalized.includes("how much")) {
      return {
        rawTranscript: transcript,
        intent: "QUERY_SALES",
        partyName: null,
        amountPaisa: null,
        amountPkr: null,
        itemNote: null,
        quantityMilli: null,
        unit: null,
        confidence: 0.95,
        clarificationMessageUrdu: "کیا آپ آج کی کل فروخت دیکھنا چاہتے ہیں؟",
      };
    }
  }

  // 2. Extract Numbers for Amounts
  // Look for standalone numbers like 500, 1000, 2500
  const numberRegex = /\b(\d+(?:\.\d+)?)\b/g;
  const numbersFound: number[] = [];
  let match;
  while ((match = numberRegex.exec(normalized)) !== null) {
    const num = parseFloat(match[1]);
    if (!isNaN(num)) {
      numbersFound.push(num);
    }
  }

  // Common multipliers in speech: e.g. "5 hazar" -> 5000
  let parsedAmountPkr: number | null = null;
  if (normalized.includes("ہزار") || normalized.includes("hazar")) {
    const beforeHazar = normalized.split(/ہزار|hazar/)[0].trim().split(" ").pop();
    if (beforeHazar && !isNaN(Number(beforeHazar))) {
      parsedAmountPkr = Number(beforeHazar) * 1000;
    }
  } else if (numbersFound.length > 0) {
    // Pick the largest number as amount if multiple numbers (e.g. 500 udhar chini 2 kg)
    parsedAmountPkr = Math.max(...numbersFound);
  }

  // Check unit & quantity if smaller number exists
  let quantityMilli: number | null = null;
  let unit: string | null = null;

  if (normalized.includes("کلو") || normalized.includes("kg") || normalized.includes("kilo")) {
    unit = "KG";
    const qty = numbersFound.find((n) => n !== parsedAmountPkr);
    quantityMilli = qty ? Math.round(qty * 1000) : 1000;
  } else if (normalized.includes("گرام") || normalized.includes("gram")) {
    unit = "GRAM";
    const qty = numbersFound.find((n) => n !== parsedAmountPkr);
    quantityMilli = qty ? Math.round(qty) : 500;
  } else if (normalized.includes("لیٹر") || normalized.includes("liter") || normalized.includes("litre")) {
    unit = "LITER";
    const qty = numbersFound.find((n) => n !== parsedAmountPkr);
    quantityMilli = qty ? Math.round(qty * 1000) : 1000;
  } else if (normalized.includes("بوری") || normalized.includes("bori")) {
    unit = "BORI";
    const qty = numbersFound.find((n) => n !== parsedAmountPkr);
    quantityMilli = qty ? Math.round(qty * 1000) : 1000;
  } else if (normalized.includes("درجن") || normalized.includes("dozen")) {
    unit = "DOZEN";
    const qty = numbersFound.find((n) => n !== parsedAmountPkr);
    quantityMilli = qty ? Math.round(qty * 1000) : 1000;
  } else if (normalized.includes("عدد") || normalized.includes("piece")) {
    unit = "PIECE";
    const qty = numbersFound.find((n) => n !== parsedAmountPkr);
    quantityMilli = qty ? Math.round(qty * 1000) : 1000;
  }

  // 3. Extract item description (e.g. "چینی", "گھی", "چاول", "آٹا", "تیل", "دال")
  const karyanaItems = ["چینی", "گھی", "چاول", "آٹا", "تیل", "دال", "دودھ", "پتی", "صابن", "بسکٹ", "مصالحہ", "شیمپو"];
  let itemNote: string | null = null;
  for (const item of karyanaItems) {
    if (normalized.includes(item)) {
      itemNote = item;
      break;
    }
  }

  // 4. Determine Intent: Udhaar vs Payment vs Balance Query
  let intent: ParsedIntent = "UNKNOWN";

  const isUdhaar =
    normalized.includes("ادھار") ||
    normalized.includes("udhar") ||
    normalized.includes("لکھو") ||
    normalized.includes("نام") ||
    normalized.includes("likho");

  const isPayment =
    normalized.includes("جمع") ||
    normalized.includes("وصول") ||
    normalized.includes("واپس") ||
    normalized.includes("ادا") ||
    normalized.includes("jama") ||
    normalized.includes("wasool") ||
    normalized.includes("wapis");

  const isBalanceQuery =
    (normalized.includes("کتن") || normalized.includes("kitn") || normalized.includes("بیلنس") || normalized.includes("balance")) &&
    !isUdhaar &&
    !isPayment;

  if (isUdhaar) {
    intent = "ADD_UDHAAR";
  } else if (isPayment) {
    intent = "ADD_PAYMENT";
  } else if (isBalanceQuery) {
    intent = "QUERY_BALANCE";
  }

  // 5. Extract Party Name
  // Strip keywords to get remaining words as name
  const stopWords = [
    "ادھار", "udhar", "udhaar", "جمع", "jama", "وصول", "wasool", "واپس", "wapis",
    "روپے", "rupay", "rs", "کا", "کی", "کو", "ko", "ka", "ki", "نے", "ne",
    "کتنا", "kitna", "ہے", "hai", "لکھو", "likho", "کلو", "kg", "گرام", "gram",
    "لیٹر", "liter", "بوری", "درجن", "عدد"
  ];
  if (itemNote) stopWords.push(itemNote);

  const tokens = normalized.split(/\s+/).filter((t) => !stopWords.includes(t) && isNaN(Number(t)));
  const partyName = tokens.length > 0 ? tokens[0] : null;

  const amountPaisa = parsedAmountPkr ? BigInt(Math.round(parsedAmountPkr * 100)) : null;

  // Build clarification Urdu text
  let clarificationMessageUrdu = "";
  if (intent === "ADD_UDHAAR") {
    clarificationMessageUrdu = `${partyName || "گاہک"} کو ${parsedAmountPkr ? `Rs. ${parsedAmountPkr}` : ""} ادھار درج کریں؟${itemNote ? ` (${itemNote})` : ""}`;
  } else if (intent === "ADD_PAYMENT") {
    clarificationMessageUrdu = `${partyName || "گاہک"} سے ${parsedAmountPkr ? `Rs. ${parsedAmountPkr}` : ""} وصولی درج کریں؟`;
  } else if (intent === "QUERY_BALANCE") {
    clarificationMessageUrdu = `${partyName || "گاہک"} کا کھاتہ بیلنس تلاش کریں؟`;
  } else {
    clarificationMessageUrdu = "آواز کی صحیح سمجھ نہیں آئی، دوبارہ بولیں";
  }

  return {
    rawTranscript: transcript,
    intent,
    partyName,
    amountPaisa,
    amountPkr: parsedAmountPkr,
    itemNote,
    quantityMilli,
    unit,
    confidence: intent !== "UNKNOWN" && (amountPaisa !== null || intent === "QUERY_BALANCE") ? 0.9 : 0.4,
    clarificationMessageUrdu,
  };
}
