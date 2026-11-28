/**
 * Converts integer paisa into Roman Urdu and Urdu script amount phrasing.
 * Example: 50000n -> "Paanch sau rupay (Rs 500)"
 */
import { formatPaisa } from "./money";

const ONES_ROMAN = [
  "sifar", "ek", "do", "teen", "chaar", "paanch", "chhe", "saat", "aath", "nau",
  "das", "gyarah", "barah", "terah", "chaudah", "pandrah", "solah", "satrah", "atharah", "unnees",
  "bees", "ikkees", "baees", "tees", "chaubees", "pachchees", "chhabbees", "sattaees", "atthaees", "untees",
  "tees", "iktees", "battees", "taintees", "chauntees", "paintees", "chattees", "saintees", "adtees", "untaalees",
  "chaalees", "iktaalees", "bayaalees", "taintaalees", "chawaalees", "paintaalees", "chhiyaalees", "saintaalees", "adtaalees", "unchaas",
  "pachaas", "ikyaawan", "baawan", "tirpan", "chawwan", "pachpan", "chhappan", "sattaawan", "atthaawan", "unsath",
  "saath", "iksath", "baasath", "tirsath", "chausath", "painsath", "chiyaasath", "sadsath", "adsath", "unhattar",
  "sattar", "ikhattar", "bahattar", "tihattar", "chauhattar", "pachhattar", "chihattar", "sathattar", "athhattar", "unaasi",
  "assi", "ikyaasi", "bayaasi", "tiraasi", "chauraasi", "pachaasi", "chiyaasi", "sataasi", "athaasi", "nawaasi",
  "nawwe", "ikyaanwe", "baanwe", "tiraanwe", "chauraanwe", "pachaanwe", "chiyaanwe", "sataanwe", "athaanwe", "ninaanwe",
];

// Fix index 23 collision ("tees" vs "taees")
ONES_ROMAN[23] = "taees";

function intToRomanUrdu(num: bigint): string {
  if (num === 0n) return "sifar";
  if (num < 0n) return `manfi ${intToRomanUrdu(-num)}`;

  const parts: string[] = [];
  const crore = num / 10_000_000n;
  let rem = num % 10_000_000n;
  const lakh = rem / 100_000n;
  rem = rem % 100_000n;
  const hazaar = rem / 1_000n;
  rem = rem % 1_000n;
  const sau = rem / 100n;
  const last = Number(rem % 100n);

  if (crore > 0n) parts.push(`${intToRomanUrdu(crore)} crore`);
  if (lakh > 0n) parts.push(`${ONES_ROMAN[Number(lakh)] ?? lakh.toString()} lakh`);
  if (hazaar > 0n) parts.push(`${ONES_ROMAN[Number(hazaar)] ?? hazaar.toString()} hazaar`);
  if (sau > 0n) parts.push(`${ONES_ROMAN[Number(sau)]} sau`);
  if (last > 0) parts.push(ONES_ROMAN[last]);

  return parts.join(" ");
}

export function paisaToRomanUrduWords(paisa: bigint | number): string {
  const val = typeof paisa === "bigint" ? paisa : BigInt(Math.trunc(paisa));
  const abs = val < 0n ? -val : val;
  const rupees = abs / 100n;
  const remPaisa = Number(abs % 100n);
  const raw = intToRomanUrdu(rupees);
  const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1);
  const paisaSuffix = remPaisa > 0 ? ` aur ${ONES_ROMAN[remPaisa]} paisa` : "";
  const formatted = formatPaisa(abs);
  return `${val < 0n ? "Advance " : ""}${capitalized} rupay${paisaSuffix} (${formatted})`;
}
