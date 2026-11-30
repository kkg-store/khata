// KKGS Khata — Urdu Number Words Conversion (MASTER 7.2 & 10.4)
// Converts monetary rupee values to Pakistani Urdu words (e.g. "دو ہزار پانچ سو روپے")

const ONES: Record<number, string> = {
  0: "صفر",
  1: "ایک",
  2: "دو",
  3: "تین",
  4: "چار",
  5: "پانچ",
  6: "چھ",
  7: "سات",
  8: "آٹھ",
  9: "نو",
  10: "دس",
  11: "گیارہ",
  12: "بارہ",
  13: "تیرہ",
  14: "چودہ",
  15: "پندرہ",
  16: "سولہ",
  17: "سترہ",
  18: "اٹھارہ",
  19: "انیس",
  20: "بیس",
  21: "اکیس",
  22: "بائیس",
  23: "تیئیس",
  24: "چوبیس",
  25: "پچیس",
  26: "چھبیس",
  27: "ستائیس",
  28: "اٹَھائیس",
  29: "انتیس",
  30: "تیس",
  31: "اکتیس",
  32: "بتیس",
  33: "تینتیس",
  34: "چونتیس",
  35: "پینتیس",
  36: "چھتیس",
  37: "سینتیس",
  38: "اڑتیس",
  39: "انتالیس",
  40: "چالیس",
  41: "اکتالیس",
  42: "بیالیس",
  43: "تینتالیس",
  44: "چوالیس",
  45: "پینتالیس",
  46: "چھیاسٹھ",
  47: "سینتالیس",
  48: "اڑتالیس",
  49: "انچاس",
  50: "پچاس",
  51: "اکیاون",
  52: "باون",
  53: "ترپن",
  54: "چون",
  55: "پچپن",
  56: "چھپن",
  57: "ستاون",
  58: "اٹھاون",
  59: "انسٹھ",
  60: "ساٹھ",
  61: "اکسٹھ",
  62: "باسٹھ",
  63: "تریسٹھ",
  64: "چونسٹھ",
  65: "پینسٹھ",
  66: "چھیاسٹھ",
  67: "سڑسٹھ",
  68: "اڑسٹھ",
  69: "انہتر",
  70: "ستر",
  71: "اکہتر",
  72: "بہتر",
  73: "تہتر",
  74: "چوہتر",
  75: "پچہتر",
  76: "چھہتر",
  77: "ستتر",
  78: "اٹھہتر",
  79: "اناسی",
  80: "اسی",
  81: "اکیاسی",
  82: "بیاسی",
  83: "تراسی",
  84: "چوراسی",
  85: "پچاسی",
  86: "چھیاسی",
  87: "ستاسی",
  88: "اٹھاسی",
  89: "نواسی",
  90: "نوے",
  91: "اکیانوے",
  92: "بانوے",
  93: "ترانوے",
  94: "چورانوے",
  95: "پچانوے",
  96: "چھیانوے",
  97: "ستانوے",
  98: "اٹھانوے",
  99: "نناوے",
};

export function numberToUrduWords(amount: number): string {
  if (isNaN(amount) || amount === 0) return "صفر روپے";
  if (amount < 0) return `منفی ${numberToUrduWords(Math.abs(amount))}`;

  const num = Math.floor(amount);
  const parts: string[] = [];

  // Crores (1,00,00,000)
  const crore = Math.floor(num / 10000000);
  let remainder = num % 10000000;

  if (crore > 0) {
    parts.push(`${convertHundreds(crore)} کروڑ`);
  }

  // Lakhs (1,00,000)
  const lakh = Math.floor(remainder / 100000);
  remainder = remainder % 100000;

  if (lakh > 0) {
    parts.push(`${convertHundreds(lakh)} لاکھ`);
  }

  // Thousands (1,000)
  const thousand = Math.floor(remainder / 1000);
  remainder = remainder % 1000;

  if (thousand > 0) {
    parts.push(`${convertHundreds(thousand)} ہزار`);
  }

  // Hundreds (100)
  const hundred = Math.floor(remainder / 100);
  remainder = remainder % 100;

  if (hundred > 0) {
    parts.push(`${ONES[hundred]} سو`);
  }

  // Under 100
  if (remainder > 0) {
    parts.push(ONES[remainder]);
  }

  return `${parts.join(" ")} روپے`.trim();
}

function convertHundreds(n: number): string {
  if (n <= 99) return ONES[n] || "";
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (rem === 0) return `${ONES[h]} سو`;
  return `${ONES[h]} سو ${ONES[rem]}`;
}
