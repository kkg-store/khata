import {
  Bricolage_Grotesque,
  Onest,
  Pixelify_Sans,
  JetBrains_Mono,
  Noto_Nastaliq_Urdu,
  Noto_Naskh_Arabic,
} from "next/font/google";

export const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const ui = Onest({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

export const pixel = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
  preload: false,
});

export const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const urduProse = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-urdu-prose",
  display: "swap",
  preload: false,
});

export const urduUi = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-urdu-ui",
  display: "swap",
  preload: false,
});
