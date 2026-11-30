/**
 * KKGS Khata — Animated Pixel Sprite Sequences
 * Canonical specifications from CONTRACT-008-ART-CATALOG section 4.
 *
 * Each sequence has verified rectangular frames and uses step timing.
 */

import type { AnimatedSpriteData } from "./types";

/**
 * 4 frames, 16x11 px. Open ledger book with pages flipping.
 * Primary usage: Initial app preloader & loading transitions.
 */
export const ledgerFlip: AnimatedSpriteData = {
  name: "ledger_flip",
  width: 16,
  height: 11,
  fps: 8,
  description: "Ledger book with pages turning from right to left",
  frames: [
    // Frame 0: Flat open ledger
    [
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
    // Frame 1: Right page curling up
    [
      "PPPPPPPPPPPPPPPP",
      "PWWWWWWPPWWWWWPP",
      "PWMMMMWPPWMMMPWP",
      "PWWWWWWPPWWWPWWP",
      "PWMMMMWPPWMPMMWP",
      "PWWWWWWPPWPWWWWP",
      "PWMMMMWPPWMPMMWP",
      "PWWWWWWPPWWWPWWP",
      "PWMMMMWPPWMMMPWP",
      "PWWWWWWPPWWWWWPP",
      "PPPPPPPPPPPPPPPP",
    ],
    // Frame 2: Page vertical in center spine
    [
      "PPPPPPPPPPPPPPPP",
      "PWWWWWWPPPPWWWWP",
      "PWMMMMWPMMMPMMWP",
      "PWWWWWWPWWWPWWWP",
      "PWMMMMWPMMMPMMWP",
      "PWWWWWWPWWWPWWWP",
      "PWMMMMWPMMMPMMWP",
      "PWWWWWWPWWWPWWWP",
      "PWMMMMWPMMMPMMWP",
      "PWWWWWWPWWWPWWWP",
      "PPPPPPPPPPPPPPPP",
    ],
    // Frame 3: Page landing on left side
    [
      "PPPPPPPPPPPPPPPP",
      "PPWWWWWPPWWWWWWP",
      "PWPMMMWPPWMMMMWP",
      "PWWPWWWPWWWWWWWP",
      "PWMMMPWPPWMMMMWP",
      "PWWWWPWPWWWWWWWP",
      "PWMMMPWPPWMMMMWP",
      "PWWPWWWPWWWWWWWP",
      "PWPMMMWPPWMMMMWP",
      "PPWWWWWPPWWWWWWP",
      "PPPPPPPPPPPPPPPP",
    ],
  ],
} as const;

/**
 * 4 frames, 8x8 px. 3D rotational spin of Pakistani brass coin.
 * Primary usage: Cash collections, payment success moment.
 */
export const coinSpin: AnimatedSpriteData = {
  name: "coin_spin",
  width: 8,
  height: 8,
  fps: 8,
  description: "Pakistani brass coin rotating 360 degrees",
  frames: [
    // Frame 0: Face-on circle
    [
      "..oooo..",
      ".ohhyyo.",
      "ohhyyyyo",
      "ohyyyyyo",
      "oyyyyyyo",
      "oyyyyyyo",
      ".oyyyyo.",
      "..oooo..",
    ],
    // Frame 1: 3/4 turn angled
    [
      "...oooo.",
      "..ohhyo.",
      ".ohhyyyo",
      ".ohyyyyo",
      ".oyyyyyo",
      ".oyyyyyo",
      "..oyyyo.",
      "...oooo.",
    ],
    // Frame 2: Edge-on vertical disk
    [
      "...oo...",
      "..ohyo..",
      "..ohyo..",
      "..oyyo..",
      "..oyyo..",
      "..oyyo..",
      "..oyyo..",
      "...oo...",
    ],
    // Frame 3: Inverted 3/4 turn
    [
      ".oooo...",
      ".oyhho..",
      "oyyyhho.",
      "oyyyyho.",
      "oyyyyyo.",
      "oyyyyyo.",
      ".oyyyo..",
      ".oooo...",
    ],
  ],
} as const;

/**
 * 3 frames, 16x12 px. Floating envelope dispatching into flight.
 * Primary usage: /verify screen & receipt email dispatch.
 */
export const envelopeFly: AnimatedSpriteData = {
  name: "envelope_fly",
  width: 16,
  height: 12,
  fps: 6,
  description: "Sealed envelope gliding through air with motion drift",
  frames: [
    // Frame 0: Neutral hover
    [
      "PPPPPPPPPPPPPPPP",
      "PBBPBBBBBBBBrrBP",
      "PBBBBPBBBBBBrrBP",
      "PBBBBBPBBBBBBBBP",
      "PBBBBBBPBBBBBBBP",
      "PBBBBBBBPBBBBBBP",
      "PBBBBBBPBBBBBBBP",
      "PBBBBBPBBBBBBBBP",
      "PBBBBPBBBBBBBGBP",
      "PBBPBBBBBBBBBBBP",
      "PBBBBBBBBBBBBBBP",
      "PPPPPPPPPPPPPPPP",
    ],
    // Frame 1: Rising with wind trail below
    [
      ".PPPPPPPPPPPPPPP",
      "PPBBPBBBBBBBBrrB",
      "PPBBBBPBBBBBBrrB",
      "PPBBBBBPBBBBBBBB",
      "PPBBBBBBPBBBBBBB",
      "PPBBBBBBBPBBBBBB",
      "PPBBBBBBPBBBBBBB",
      "PPBBBBBPBBBBBBBB",
      "PPBBBBPBBBBBBBGB",
      "PPBBPBBBBBBBBBBB",
      ".PPPPPPPPPPPPPPP",
      "..MMMM...MMMM...",
    ],
    // Frame 2: Gliding forward
    [
      "....PPPPPPPPPPPP",
      "...PPBBPBBBBBBrr",
      "...PPBBBBPBBBBBr",
      "...PPBBBBBPBBBBB",
      "..MMMMPBBBBBBPBB",
      "MM..PPBBBBBBBPBB",
      "..MMMMPBBBBBBPBB",
      "...PPBBBBBPBBBBB",
      "...PPBBBBPBBBBBG",
      "...PPBBPBBBBBBBB",
      "....PPPPPPPPPPPP",
      "................",
    ],
  ],
} as const;

/**
 * 3 frames, 16x16 px. Notification bell oscillating.
 * Primary usage: Reminder queue execution & alert center.
 */
export const bellRing: AnimatedSpriteData = {
  name: "bell_ring",
  width: 16,
  height: 16,
  fps: 8,
  description: "Notification bell swinging left and right",
  frames: [
    // Frame 0: Centered
    [
      "......PPPP......",
      ".....PooyyoP....",
      ".....PoyyyyoP...",
      "....PohyyyyoP...",
      "....PohyyyyyoP..",
      "...PohyyyyyyoP..",
      "...PohyyyyyyyoP.",
      "..PohyyyyyyyyyoP",
      "..PohyyyyyyyyyoP",
      ".PohhhhhhhhhhhyP",
      ".PPPPPPPPPPPPPPP",
      ".....PooP.......",
      "....PyyyyP......",
      ".....PooP.......",
      "......PP........",
      "................",
    ],
    // Frame 1: Swung left with clapper right & vibration waves left
    [
      ".....PPPP.......",
      "....PooyyoP.....",
      "....PoyyyyoP....",
      "...PohyyyyoP....",
      "..M.PohyyyyyoP..",
      ".M.PohyyyyyyoP..",
      "..MPohyyyyyyyoP.",
      ".PohyyyyyyyyyoP.",
      ".PohyyyyyyyyyoP.",
      "PohhhhhhhhhhhyP.",
      "PPPPPPPPPPPPPPP.",
      ".......PooP.....",
      "......PyyyyP....",
      ".......PooP.....",
      "........PP......",
      "................",
    ],
    // Frame 2: Swung right with clapper left & vibration waves right
    [
      ".......PPPP.....",
      ".....PooyyoP....",
      ".....PoyyyyoP...",
      ".....PohyyyyoP..",
      "...PohyyyyyoP.M.",
      "...PohyyyyyyoP.M",
      "....PohyyyyyyyoP",
      "....Pohyyyyyyyyy",
      "....Pohyyyyyyyyy",
      "....Pohhhhhhhhhh",
      "....PPPPPPPPPPPP",
      "....PooP........",
      "...PyyyyP.......",
      "....PooP........",
      ".....PP.........",
      "................",
    ],
  ],
} as const;

/**
 * 2 frames, 20x14 px. Kirana delivery truck with animated wheels.
 * Primary usage: Active delivery orders & tracking.
 */
export const truckWheels: AnimatedSpriteData = {
  name: "truck_wheels",
  width: 20,
  height: 14,
  fps: 6,
  description: "Delivery van with turning wheel spokes",
  frames: [
    // Frame 0: Cross + wheel spokes
    [
      ".......PPPPPPPP.....",
      ".......PBBBBBBBP....",
      "..PPPPPPBBBBBBBP....",
      ".PSWWWWPBBBBBBBP....",
      ".PSWWWWPBBBBBBBP....",
      ".PSWWWWPPPPPPPPPP...",
      "PPPPPPPPBBBBBBBBBP..",
      "PhPPPPPPBBBBBBBBBP..",
      "PPPPPPPPPPPPPPPPPP..",
      "...PPPPP....PPPPP...",
      "..PSSSSP...PSSSSP...",
      "..PSTTSP...PSTTSP...",
      "..PSSSSP...PSSSSP...",
      "...PPPPP....PPPPP...",
    ],
    // Frame 1: Diagonal x wheel spokes & puff of exhaust
    [
      ".......PPPPPPPP.....",
      ".......PBBBBBBBP....",
      "..PPPPPPBBBBBBBP....",
      ".PSWWWWPBBBBBBBP....",
      ".PSWWWWPBBBBBBBP....",
      ".PSWWWWPPPPPPPPPP...",
      "PPPPPPPPBBBBBBBBBP..",
      "PhPPPPPPBBBBBBBBBP..",
      "PPPPPPPPPPPPPPPPPP..",
      "...PPPPP....PPPPP...",
      "..PSTSTP...PSTSTP...",
      "..PSSSSP...PSSSSP...",
      "..PSTSTP...PSTSTP...",
      "...PPPPP....PPPPP...",
    ],
  ],
} as const;

/**
 * 3 frames, 12x4 px. Pulsing 3-dot pixel loader.
 * Primary usage: Inline button loading, micro-progress indicator.
 */
export const loadingDots: AnimatedSpriteData = {
  name: "loading_dots",
  width: 12,
  height: 4,
  fps: 4,
  description: "Three pulsing pixel dots loader",
  frames: [
    // Frame 0: Dot 1 active
    [
      ".PP..MM..MM.",
      ".PP..MM..MM.",
      "............",
      "............",
    ],
    // Frame 1: Dot 2 active
    [
      ".MM..PP..MM.",
      ".MM..PP..MM.",
      "............",
      "............",
    ],
    // Frame 2: Dot 3 active
    [
      ".MM..MM..PP.",
      ".MM..MM..PP.",
      "............",
      "............",
    ],
  ],
} as const;

/**
 * 3 frames, 24x12 px. Heavy green "PAID" stamp pressing down onto customer ledger card.
 * Primary usage: Moment when customer balance reaches zero.
 */
export const paidStampPress: AnimatedSpriteData = {
  name: "paid_stamp_press",
  width: 24,
  height: 12,
  fps: 5,
  description: "Heavy green PAID stamp pressing onto ledger card",
  frames: [
    // Frame 0: Stamp hovering above ledger with shadow below
    [
      ".........PPPPPP.........",
      ".........PTTTTP.........",
      ".........PTTTTP.........",
      "........PPPPPPPP........",
      ".......PggggggggP.......",
      ".......PggggggggP.......",
      ".......PPPPPPPPPP.......",
      "........................",
      "........................",
      ".....MMMMMMMMMMMMMM.....",
      "....MMMMMMMMMMMMMMMM....",
      "........................",
    ],
    // Frame 1: Stamp smashing down with impact marks
    [
      "........................",
      ".........PPPPPP.........",
      ".........PTTTTP.........",
      "........PPPPPPPP........",
      ".......PggggggggP.......",
      ".......PggggggggP.......",
      ".......PPPPPPPPPP.......",
      "g..gggggggggggggggggg..g",
      ".gg..................gg.",
      "..gggggggggggggggggggg..",
      "........................",
      "........................",
    ],
    // Frame 2: Crisp stamped PAID rectangular ink imprint
    [
      "........................",
      ".gggggggggggggggggggggg.",
      ".g....................g.",
      ".g..gggg..gg..g.ggg...g.",
      ".g..g..g.g..g.g.g..g..g.",
      ".g..gggg.gggg.g.g..g..g.",
      ".g..g....g..g.g.g..g..g.",
      ".g..g....g..g.g.ggg...g.",
      ".g....................g.",
      ".gggggggggggggggggggggg.",
      "........................",
      "........................",
    ],
  ],
} as const;
