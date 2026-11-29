/**
 * Converts PKR numbers into fluent Urdu and English words.
 * Single source of truth for receipts, vouchers, and live quick-entry inputs.
 */

const urduOnes = [
  "", "ایک", "دو", "تین", "چار", "پانچ", "چھ", "سات", "آٹھ", "نو", "دس",
  "گیارہ", "بارہ", "تیرہ", "چودہ", "پندرہ", "سولہ", "سترہ", "اٹھارہ", "انیس", "بیس",
  "اکیس", "بائیس", "تیئیس", "چوبیس", "پچیس", "چھبیس", "ستائیس", "اٹھائیس", "انتیس", "تیس",
  "اکتیس", "بتیس", "تینتیس", "چونتیس", "پینتیس", "چھتیس", "سینتیس", "اڑتیس", "انتالیس", "چالیس",
  "اکتالیس", "بیالیس", "تینتالیس", "چوالیس", "پینتالیس", "چھیاس", "سینتالیس", "اڑتالیس", "انچاس", "پچاس",
  "اکیاون", "باون", "ترپن", "چون", "پچپن", "چھپن", "ستاون", "اٹھاون", "انسٹھ", "ساٹھ",
  "اکسٹھ", "باسٹھ", "تریسٹھ", "چونسٹھ", "پینسٹھ", "چھیاسٹھ", "سڑسٹھ", "اڑسٹھ", "انہتر", "ستر",
  "اکہتر", "بہتر", "تہتر", "چوہتر", "پچہتر", "چھہتر", "ستتر", "اٹھہتر", "اناسی", "اسی",
  "اکیاسی", "بیاسی", "تراسی", "چوراسی", "پچاسی", "چھیاسی", "ستاسی", "اٹھاسی", "نواسی", "نوے",
  "اکیانوے", "بانوے", "ترانوے", "چورانوے", "پچانوے", "چھیانوے", "ستانوے", "اٹھانوے", "ننانوے",
];

const englishOnes = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];

const englishTens = [
  "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
];

export function rupeesToUrduWords(rupees: number | bigint): string {
  const num = typeof rupees === "bigint" ? Number(rupees) : Math.floor(rupees);
  if (num === 0) return "صفر روپے";
  if (num < 0) return "منفی " + rupeesToUrduWords(-num);

  let remaining = num;
  const parts: string[] = [];

  // Crores (10,000,000)
  const crore = Math.floor(remaining / 10000000);
  if (crore > 0) {
    parts.push(`${urduOnes[crore] || crore} کروڑ`);
    remaining %= 10000000;
  }

  // Lakhs (100,000)
  const lakh = Math.floor(remaining / 100000);
  if (lakh > 0) {
    parts.push(`${urduOnes[lakh] || lakh} لاکھ`);
    remaining %= 100000;
  }

  // Thousands (1,000)
  const thousand = Math.floor(remaining / 1000);
  if (thousand > 0) {
    parts.push(`${urduOnes[thousand] || thousand} ہزار`);
    remaining %= 1000;
  }

  // Hundreds (100)
  const hundred = Math.floor(remaining / 100);
  if (hundred > 0) {
    parts.push(`${urduOnes[hundred] || hundred} سو`);
    remaining %= 100;
  }

  // 1 to 99
  if (remaining > 0) {
    parts.push(urduOnes[remaining] || String(remaining));
  }

  return parts.join(" ") + " روپے فقط";
}

export function rupeesToEnglishWords(rupees: number | bigint): string {
  const num = typeof rupees === "bigint" ? Number(rupees) : Math.floor(rupees);
  if (num === 0) return "Zero Rupees";
  if (num < 0) return "Negative " + rupeesToEnglishWords(-num);

  let remaining = num;
  const parts: string[] = [];

  const crore = Math.floor(remaining / 10000000);
  if (crore > 0) {
    parts.push(`${convertChunkEnglish(crore)} Crore`);
    remaining %= 10000000;
  }

  const lakh = Math.floor(remaining / 100000);
  if (lakh > 0) {
    parts.push(`${convertChunkEnglish(lakh)} Lakh`);
    remaining %= 100000;
  }

  const thousand = Math.floor(remaining / 1000);
  if (thousand > 0) {
    parts.push(`${convertChunkEnglish(thousand)} Thousand`);
    remaining %= 1000;
  }

  const hundred = Math.floor(remaining / 100);
  if (hundred > 0) {
    parts.push(`${convertChunkEnglish(hundred)} Hundred`);
    remaining %= 100;
  }

  if (remaining > 0) {
    parts.push(convertChunkEnglish(remaining));
  }

  return `${parts.join(" ")} Rupees Only`;
}

function convertChunkEnglish(n: number): string {
  if (n < 20) return englishOnes[n] || "";
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return `${englishTens[ten]}${one > 0 ? " " + englishOnes[one] : ""}`;
}
