/**
 * KKGS Khata — App Launcher Icon Master Grid
 * Canonical specification from CONTRACT-008-ART-CATALOG section 6.
 *
 * 16x16 pixel art letter "K" in Pine on Paper background.
 */

import type { SpriteData } from "./types";

export const appIcon: SpriteData = {
  name: "app_icon",
  width: 16,
  height: 16,
  description: "App launcher icon 16x16 pixel K master grid",
  grid: [
    "PPPPPPPPPPPPPPPP",
    "P..............P",
    "P..............P",
    "P..PPPP..PPPP..P",
    "P..PPPP..PPPP..P",
    "P..PPPP.PPPP...P",
    "P..PPPPPPPP....P",
    "P..PPPPPPP.....P",
    "P..PPPPPPPP....P",
    "P..PPPP.PPPP...P",
    "P..PPPP..PPPP..P",
    "P..PPPP...PPPP.P",
    "P..PPPP...PPPP.P",
    "P..............P",
    "P..............P",
    "PPPPPPPPPPPPPPPP",
  ],
} as const;

/**
 * Solid background variant for Android adaptive icon background layer
 */
export const appIconSolid: SpriteData = {
  name: "app_icon_solid",
  width: 16,
  height: 16,
  description: "App launcher icon with paper fill instead of transparency",
  grid: [
    "PPPPPPPPPPPPPPPP",
    "PBBBBBBBBBBBBBBP",
    "PBBBBBBBBBBBBBBP",
    "PBBPPPPBBPPPPGBP",
    "PBBPPPPBBPPPPGBP",
    "PBBPPPPBPPPPBBBP",
    "PBBPPPPPPPPBBBBP",
    "PBBPPPPPPPBBSBBP",
    "PBBPPPPPPPPBBBBP",
    "PBBPPPPBPPPPBBBP",
    "PBBPPPPBBPPPPGBP",
    "PBBPPPPBBBPPPPBP",
    "PBBPPPPBBBPPPPBP",
    "PBBBBBBBBBBBBBBP",
    "PBBBBBBBBBBBBBBP",
    "PPPPPPPPPPPPPPPP",
  ],
} as const;

/**
 * Monochrome silhouette for Android status bar notifications
 */
export const appIconMonochrome: SpriteData = {
  name: "app_icon_monochrome",
  width: 16,
  height: 16,
  description: "Monochrome notification icon",
  grid: [
    "................",
    "................",
    "..WWWW..WWWW....",
    "..WWWW..WWWW....",
    "..WWWW.WWWW.....",
    "..WWWWWWWW......",
    "..WWWWWWW.......",
    "..WWWWWWWW......",
    "..WWWW.WWWW.....",
    "..WWWW..WWWW....",
    "..WWWW...WWWW...",
    "..WWWW...WWWW...",
    "................",
    "................",
    "................",
    "................",
  ],
} as const;

export const ANDROID_ICON_SIZES = [
  { name: "mdpi", size: 48 },
  { name: "hdpi", size: 72 },
  { name: "xhdpi", size: 96 },
  { name: "xxhdpi", size: 144 },
  { name: "xxxhdpi", size: 192 },
  { name: "playstore", size: 512 },
] as const;
