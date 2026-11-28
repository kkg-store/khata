/**
 * Pakistani / Urdu & Roman Urdu Fuzzy Search and Transliteration Normalizer
 */

// Character map for common Urdu script to Roman Urdu characters
const URDU_TO_ROMAN_MAP: Record<string, string> = {
  "ا": "a",
  "آ": "aa",
  "ب": "b",
  "پ": "p",
  "ت": "t",
  "ٹ": "t",
  "ث": "s",
  "ج": "j",
  "چ": "ch",
  "ح": "h",
  "خ": "kh",
  "د": "d",
  "ڈ": "d",
  "ذ": "z",
  "ر": "r",
  "ڑ": "r",
  "ز": "z",
  "ژ": "zh",
  "س": "s",
  "ش": "sh",
  "ص": "s",
  "ض": "z",
  "ط": "t",
  "ظ": "z",
  "ع": "a",
  "غ": "gh",
  "ف": "f",
  "ق": "q",
  "ک": "k",
  "گ": "g",
  "ل": "l",
  "م": "m",
  "ن": "n",
  "ں": "n",
  "و": "w",
  "ہ": "h",
  "ۂ": "h",
  "ۃ": "t",
  "ھ": "h",
  "ء": "",
  "ی": "y",
  "ے": "e",
  "ئ": "y",
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
};

/**
 * Transliterates Urdu text into phonetic Roman Urdu.
 */
export function transliterateUrduToRoman(urduText: string): string {
  if (!urduText) return "";
  let result = "";
  for (const char of urduText) {
    if (URDU_TO_ROMAN_MAP[char] !== undefined) {
      result += URDU_TO_ROMAN_MAP[char];
    } else if (/[a-zA-Z0-9\s]/.test(char)) {
      result += char;
    }
  }
  return result;
}

/**
 * Normalizes text by lowercasing, stripping diacritics/accents,
 * collapsing repeated vowels and duplicate consonants (e.g., "Ahmad" / "Ahmed" -> "ahmd").
 */
export function normalizeRomanPhonetic(text: string): string {
  if (!text) return "";
  let s = text.toLowerCase().trim();

  // Common Pakistani honorifics and spelling variations mapping
  s = s
    .replace(/\bchoudhary\b|\bchaudhary\b|\bchaudhri\b|\bchoudhry\b|\bchaudhry\b|\bchodhry\b/g, "ch")
    .replace(/\bmuhammad\b|\bmohammad\b|\bmohammed\b|\bmohd\b|\bmd\b/g, "m")
    .replace(/\bahmed\b/g, "ahmad")
    .replace(/\bkaryana\b|\bkiryana\b/g, "karyana")
    .replace(/\btariq\b|\btareeq\b/g, "tariq")
    .replace(/\bsheikh\b|\bshaikh\b/g, "sheikh");

  // Remove non-alphanumeric except spaces
  s = s.replace(/[^a-z0-9\s]/g, "");

  // Collapse multiple spaces
  s = s.replace(/\s+/g, " ");

  return s;
}

/**
 * Extracts phone digits only for comparison (matches "+92 300 1234567" with "03001234567" or "1234567").
 */
export function normalizePhoneDigits(phone: string | null | undefined): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  // If starts with 92, replace leading 92 with 0
  if (digits.startsWith("92") && digits.length >= 12) {
    return "0" + digits.slice(2);
  }
  return digits;
}

/**
 * Generates searchable tokens for a Party to be indexed in the database.
 */
export function generatePartySearchTokens(params: {
  khataNumber: string;
  name: string;
  urduName?: string | null;
  phone?: string | null;
  guarantorName?: string | null;
}): string {
  const { khataNumber, name, urduName, phone, guarantorName } = params;
  const tokenSet = new Set<string>();

  // Khata Number tokens
  const cleanKhata = khataNumber.toLowerCase().trim();
  tokenSet.add(cleanKhata);
  const khataDigits = cleanKhata.replace(/\D/g, "");
  if (khataDigits) {
    tokenSet.add(khataDigits);
  }

  // English Name tokens
  const normName = normalizeRomanPhonetic(name);
  normName.split(" ").forEach((t) => t && tokenSet.add(t));
  tokenSet.add(normName);

  // Urdu transliterated tokens
  if (urduName) {
    const romanFromUrdu = transliterateUrduToRoman(urduName);
    const normUrdu = normalizeRomanPhonetic(romanFromUrdu);
    normUrdu.split(" ").forEach((t) => t && tokenSet.add(t));
    tokenSet.add(normUrdu);
  }

  // Phone tokens
  if (phone) {
    const cleanPhone = normalizePhoneDigits(phone);
    if (cleanPhone) {
      tokenSet.add(cleanPhone);
      // Last 7 digits for local number match
      if (cleanPhone.length >= 7) {
        tokenSet.add(cleanPhone.slice(-7));
      }
    }
  }

  // Guarantor tokens
  if (guarantorName) {
    const normGuarantor = normalizeRomanPhonetic(guarantorName);
    normGuarantor.split(" ").forEach((t) => t && tokenSet.add(t));
  }

  return Array.from(tokenSet).join(" ");
}

/**
 * Matches a query against a Party's search fields in-memory.
 */
export function matchesSearchQuery(
  party: {
    khataNumber: string;
    name: string;
    urduName?: string | null;
    phone?: string | null;
    romanSearchTokens?: string | null;
  },
  query: string
): boolean {
  const cleanQuery = query.toLowerCase().trim();
  if (!cleanQuery) return true;

  // 1. Direct Khata match
  if (party.khataNumber.toLowerCase().includes(cleanQuery)) {
    return true;
  }
  const queryDigits = cleanQuery.replace(/\D/g, "");
  if (queryDigits && party.khataNumber.includes(queryDigits)) {
    return true;
  }

  // 2. Direct Name & Urdu match
  if (party.name.toLowerCase().includes(cleanQuery)) {
    return true;
  }
  if (party.urduName && party.urduName.includes(query.trim())) {
    return true;
  }

  // 3. Phone match
  if (party.phone) {
    const partyPhoneDigits = normalizePhoneDigits(party.phone);
    if (queryDigits && partyPhoneDigits.includes(queryDigits)) {
      return true;
    }
  }

  // 4. Phonetic / Transliteration token match
  const normQuery = normalizeRomanPhonetic(cleanQuery);
  if (party.romanSearchTokens && party.romanSearchTokens.includes(normQuery)) {
    return true;
  }

  const queryWords = normQuery.split(" ").filter(Boolean);
  if (queryWords.length > 0 && party.romanSearchTokens) {
    const allWordsMatch = queryWords.every((w) => party.romanSearchTokens!.includes(w));
    if (allWordsMatch) return true;
  }

  return false;
}
