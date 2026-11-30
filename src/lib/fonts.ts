// KKGS Khata — Font Setup (MASTER 5.2)
import {
  Bricolage_Grotesque,
  Onest,
  Pixelify_Sans,
  JetBrains_Mono,
  Noto_Nastaliq_Urdu,
  Noto_Naskh_Arabic,
} from "next/font/google";

/**
 * Display and headings: Bricolage Grotesque.
 * Distinctive, warm, modern. Used for page titles, KPI numbers, section headings.
 */
export const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

/**
 * Interface and body: Onest.
 * Clean and highly legible. Used for labels, tables, forms, paragraphs.
 */
export const uiFont = Onest({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

/**
 * Pixel accent: Pixelify Sans.
 * Used ONLY for small kickers, badges, wordmark, empty-state titles, landing headings.
 * Minimum 14px. Never for body text, money, or long text.
 */
export const pixelFont = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
  preload: false,
});

/**
 * ASCII and code: JetBrains Mono.
 * Used ONLY inside AsciiArt blocks, receipt IDs, and code. Never for money.
 */
export const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

/**
 * Urdu prose & headings: Noto Nastaliq Urdu.
 */
export const urduProseFont = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-urdu-prose",
  display: "swap",
  preload: false,
});

/**
 * Urdu dense UI (buttons, tables, chips): Noto Naskh Arabic.
 */
export const urduUiFont = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-urdu-ui",
  display: "swap",
  preload: false,
});

export const fontVariables = [
  displayFont.variable,
  uiFont.variable,
  pixelFont.variable,
  monoFont.variable,
  urduProseFont.variable,
  urduUiFont.variable,
].join(" ");
