/**
 * KKGS Khata — Seed Sprites
 * Canonical specifications from CONTRACT-008-ART-CATALOG section 3.1 & MASTER.md 6.4.
 */

import type { SpriteData } from "./types";

/**
 * Open shop ledger book with lined paper.
 * 16x11 px. Used in headers, balances, ledger views.
 */
export const ledger: SpriteData = {
  name: "ledger",
  width: 16,
  height: 11,
  description: "Open shop ledger book with lined paper",
  grid: [
    "PPPPPPPPPPPPPPPP",
    "PWWWWWWPPWWWWWWP",
    "PWMMMMWPPWMMMMWP",
    "PWWWWWWPPWWWWWWP",
    "PWMMMMWPPWMMMMWP",
    "PWWWWWWPPWWWWWWP",
    "PWMMMMWPPWMMMMWP",
    "PWWWWWWPPWWWWWWP",
    "PWMMMMWPPWMMMMWP",
    "PWWWWWWPPWWWWWWP",
    "PPPPPPPPPPPPPPPP",
  ],
} as const;

/**
 * Pakistani brass coin with specular highlight.
 * 8x8 px. Used in cash payments, collection toasts, coin badge.
 */
export const coin: SpriteData = {
  name: "coin",
  width: 8,
  height: 8,
  description: "Pakistani brass coin with specular highlight",
  grid: [
    "..oooo..",
    ".ohhyyo.",
    "ohhyyyyo",
    "ohyyyyyo",
    "oyyyyyyo",
    "oyyyyyyo",
    ".oyyyyo.",
    "..oooo..",
  ],
} as const;

/**
 * Crisp green success checkmark.
 * 8x8 px. Used for verified status, payment settled, completed steps.
 */
export const check: SpriteData = {
  name: "check",
  width: 8,
  height: 8,
  description: "Crisp green success checkmark",
  grid: [
    "........",
    "......gg",
    ".....ggg",
    "g...ggg.",
    "gg.ggg..",
    "ggggg...",
    ".ggg....",
    "..g.....",
  ],
} as const;
