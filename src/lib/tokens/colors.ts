// KKGS Khata — Canonical Color Tokens (MASTER 5.1)
// Light theme strictly enforced.

export const KKGS_PALETTE = {
  // Brand foundations
  pine: "#2C423F",       // Headings, body text, primary buttons
  slate: "#4C5B61",      // Secondary text, borders, focus rings
  sage: "#829191",       // Muted structural lines, chart series
  stone: "#949B96",      // Soft borders, neutral accents
  mist: "#C5C5C5",       // Light dividers, receipt paper folds

  // Surfaces & Backgrounds
  paper: "#F6F7F6",      // Page canvas base
  card: "#FFFFFF",       // Content card background
  mutedBg: "#EEF1F0",    // Secondary controls, table headers
  accentSoft: "#E3E9E7", // Active nav items, pill highlights
  line: "#DADFDD",       // Standard component borders
  lineStrong: "#C5C5C5", // Input borders, prominent dividers

  // Typography
  textStrong: "#2C423F", // Primary text (Pine)
  textMuted: "#4C5B61",  // Secondary text (Slate)

  // Actions
  primary: "#2C423F",
  primaryHover: "#243835",
  primaryActive: "#1D2E2B",
  primaryFg: "#FFFFFF",
  ring: "#4C5B61",

  // Status & Financial (Zero emojis, semantic colors)
  success: "#2F7A5C",     // Receivable (Lena hai), income, success
  successBg: "#E4F1EA",
  danger: "#A4473A",      // Payable (Dena hai), expense, error
  dangerBg: "#F6E3DF",
  warning: "#8A6012",     // Pending, cautionary alerts
  warningBg: "#F5EBCF",
  info: "#4C5B61",
  infoBg: "#E6EBEC",

  // Pixel Art Accent (Used ONLY inside pixel art, e.g. coins. Never for UI controls.)
  brass: "#B8923A",
  brassDark: "#7A5A1E",
  brassLight: "#E8D08A",

  // Charts
  chart1: "#2C423F",
  chart2: "#4C5B61",
  chart3: "#829191",
  chart4: "#C5C5C5",
  chart5: "#2F7A5C",
} as const;

/**
 * Calculates relative luminance according to WCAG 2.1 specs.
 */
function getRelativeLuminance(hex: string): number {
  const cleanHex = hex.replace("#", "");
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Calculates WCAG contrast ratio between two hex colors.
 * Returns a value between 1 and 21 (e.g. 10.5 for 10.5:1).
 */
export function calculateContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(ratio * 100) / 100;
}

export interface ContrastAuditResult {
  pair: string;
  fg: string;
  bg: string;
  ratio: number;
  passesAA: boolean; // >= 4.5:1 (normal text)
  passesAALarge: boolean; // >= 3:1 (large text)
  passesAAA: boolean; // >= 7:1
}

export function auditWcagContrast(): ContrastAuditResult[] {
  const audits: [string, string, string][] = [
    ["Pine on White Card", KKGS_PALETTE.pine, KKGS_PALETTE.card],
    ["Pine on Paper Canvas", KKGS_PALETTE.pine, KKGS_PALETTE.paper],
    ["Slate on White Card", KKGS_PALETTE.slate, KKGS_PALETTE.card],
    ["Slate on Paper Canvas", KKGS_PALETTE.slate, KKGS_PALETTE.paper],
    ["Primary Button (White on Pine)", KKGS_PALETTE.primaryFg, KKGS_PALETTE.primary],
    ["Success on White Card", KKGS_PALETTE.success, KKGS_PALETTE.card],
    ["Success on Success Bg", KKGS_PALETTE.success, KKGS_PALETTE.successBg],
    ["Danger on White Card", KKGS_PALETTE.danger, KKGS_PALETTE.card],
    ["Danger on Danger Bg", KKGS_PALETTE.danger, KKGS_PALETTE.dangerBg],
    ["Warning on White Card", KKGS_PALETTE.warning, KKGS_PALETTE.card],
  ];

  return audits.map(([pair, fg, bg]) => {
    const ratio = calculateContrastRatio(fg, bg);
    return {
      pair,
      fg,
      bg,
      ratio,
      passesAA: ratio >= 4.5,
      passesAALarge: ratio >= 3.0,
      passesAAA: ratio >= 7.0,
    };
  });
}
