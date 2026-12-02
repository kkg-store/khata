/**
 * KKGS Khata — Domain Static Pixel Sprites (Under 24x24 px)
 * Canonical specifications from CONTRACT-008-ART-CATALOG section 3.2.
 *
 * All sprites use the 12-color brand palette and have verified rectangular dimensions.
 */

import type { SpriteData } from "./types";

/**
 * 24x24 px. Kirana shop front with striped awning, sign board, and roll-up shutter.
 * Primary usage: Home & Khata empty state.
 */
export const shopFront: SpriteData = {
  name: "shop_front",
  width: 24,
  height: 24,
  description: "Kirana store front with striped awning, shop sign, and shutter",
  grid: [
    "........................",
    "..PPPPPPPPPPPPPPPPPPPP..",
    ".PrrWWrrWWrrWWrrWWrrWWP.",
    ".PrrWWrrWWrrWWrrWWrrWWP.",
    "PrrrWWrrWWrrWWrrWWrrWWWP",
    "PWWWWWWWWWWWWWWWWWWWWWWP",
    "PPPPPPPPPPPPPPPPPPPPPPPP",
    "P..PPPPPPPPPPPPPPPPPP..P",
    "P..PWPPWPWPPWPWWWWWWP..P",
    "P..PWWWWWWWWWWWWWWWWP..P",
    "P..PPPPPPPPPPPPPPPPPP..P",
    "PPPPPPPPPPPPPPPPPPPPPPPP",
    "PSSSSSSSSSSSSSSSSSSSSSSP",
    "PSMMMMMMMMMMMMMMMMMMMMMP",
    "PSSSSSSSSSSSSSSSSSSSSSSP",
    "PSMMMMMMMMMMMMMMMMMMMMMP",
    "PSSSSSSSSSSSSSSSSSSSSSSP",
    "P.PSSSSSSSSSSSSSSSSSSP.P",
    "P.PMMMMMMMMMMMMMMMMMMP.P",
    "P.PSSSSSSSSSSSSSSSSSSP.P",
    "P.PMMMMMMMMMMMMMMMMMMP.P",
    "P.PSSSSSSSSSSSSSSSSSSP.P",
    "PTTTTTTTTTTTTTTTTTTTTTTP",
    "PPPPPPPPPPPPPPPPPPPPPPPP",
  ],
} as const;

/**
 * 16x16 px. Grain sack with rope-tied neck.
 * Primary usage: Inventory empty state & goods received.
 */
export const sackRice: SpriteData = {
  name: "sack_rice",
  width: 16,
  height: 16,
  description: "Burlap rice grain sack tied with rope",
  grid: [
    ".....PPPPPPP....",
    "....PTTBBBTTP...",
    ".....PoyyyyoP...",
    "....PoyyyyyoP...",
    "...PTTTBBBTTTP..",
    "..PTTBBBBBBBTP..",
    "..PTBBBBBBBBTP..",
    ".PTBBBPBBBBBTP..",
    ".PTBBBPBBBBBTP..",
    ".PTBBBPBBBBBTP..",
    ".PTBBBBBBBBBTP..",
    ".PTBBBBBBBBBTP..",
    "..PTBBBBBBBTP...",
    "..PTTTTTTTTTP...",
    "...PPPPPPPPP....",
    "................",
  ],
} as const;

/**
 * 16x16 px. Traditional counter balance scale.
 * Primary usage: POS weight/counter icon & balance verification.
 */
export const scale: SpriteData = {
  name: "scale",
  width: 16,
  height: 16,
  description: "Traditional Pakistani counter balance scale with two pans",
  grid: [
    ".......PP.......",
    "......PggP......",
    "..PPPPPPPPPPPP..",
    ".PS...P..P...SP.",
    ".PT...P..P...TP.",
    ".PT...P..P...TP.",
    ".PT...P..P...TP.",
    "PTMTP.P..P.PTMTP",
    ".PPP..P..P..PPP.",
    "......P..P......",
    "......P..P......",
    ".....PSSSSSP....",
    "....PSTTTTTTSP..",
    "...PTTTTTTTTTTP.",
    "..PPPPPPPPPPPP..",
    "................",
  ],
} as const;

/**
 * 16x16 px. Desktop calculator with screen and keypad.
 * Primary usage: Cashbook, quick entry sheet.
 */
export const calculator: SpriteData = {
  name: "calculator",
  width: 16,
  height: 16,
  description: "Shopkeeper desktop calculator with solar panel and keypad",
  grid: [
    ".PPPPPPPPPPPPPP.",
    ".PBBBBBBBBBBBBP.",
    ".PBSSSSSSSSSSBP.",
    ".PBBBBBBBBBBBBP.",
    ".PBWWWWWWWWWWBP.",
    ".PBWPPWPPWPPWBP.",
    ".PBWWWWWWWWWWBP.",
    ".PBBBBBBBBBBBBP.",
    ".PBPP.PP.PP.rBP.",
    ".PBBBBBBBBBBBBP.",
    ".PBPP.PP.PP.SBP.",
    ".PBBBBBBBBBBBBP.",
    ".PBPP.PP.PP.SBP.",
    ".PBBBBBBBBBBBBP.",
    ".PBPP.PP.PP.gBP.",
    ".PPPPPPPPPPPPPP.",
  ],
} as const;

/**
 * 16x20 px. Thermal slip receipt with perforated edges.
 * Primary usage: Receipts empty state & slip badge.
 */
export const receipt: SpriteData = {
  name: "receipt",
  width: 16,
  height: 20,
  description: "Perforated thermal receipt slip with barcode",
  grid: [
    ".P.P.P.P.P.P.P.P",
    "PWWWWWWWWWWWWWWP",
    "PWPPPPPPPPPPPPWP",
    "PWWWWWWWWWWWWWWP",
    "PWMMMMMMMMMMMMWP",
    "PWWWWWWWWWWWWWWP",
    "PWPPPP...PPPPPWP",
    "PWWWWWWWWWWWWWWP",
    "PWPP.....PPPPPWP",
    "PWWWWWWWWWWWWWWP",
    "PWPPPPPP.PPPPPWP",
    "PWWWWWWWWWWWWWWP",
    "PWSSSSSSSSSSSSWP",
    "PWWWWWWWWWWWWWWP",
    "PWgg...gggggggWP",
    "PWWWWWWWWWWWWWWP",
    "PWP.PP.P.PP.P.WP",
    "PWP.PP.P.PP.P.WP",
    "PWWWWWWWWWWWWWWP",
    ".P.P.P.P.P.P.P.P",
  ],
} as const;

/**
 * 16x12 px. Sealed postal envelope.
 * Primary usage: Email dispatch & invite verification.
 */
export const envelope: SpriteData = {
  name: "envelope",
  width: 16,
  height: 12,
  description: "Sealed postal envelope with corner postage stamp",
  grid: [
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
} as const;

/**
 * 16x16 px. Notification reminder bell.
 * Primary usage: Reminders empty state & notification center.
 */
export const bell: SpriteData = {
  name: "bell",
  width: 16,
  height: 16,
  description: "Brass notification bell with clapper",
  grid: [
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
} as const;

/**
 * 16x16 px. Security guard shield with checkmark.
 * Primary usage: Security, backups, authorization guards.
 */
export const shield: SpriteData = {
  name: "shield",
  width: 16,
  height: 16,
  description: "Security shield with inner checkmark",
  grid: [
    "PPPPPPPPPPPPPPPP",
    "PBBBBBBBBBBBBBBP",
    "PBTSSSSSSSSSTTBP",
    "PBTS........TTBP",
    "PBTS.....gg.TTBP",
    "PBTS....ggg.TTBP",
    "PBTS.g.ggg..TTBP",
    "PBTSggggg...TTBP",
    "PBTS.ggg....TTBP",
    ".PTS..g.....TTBP",
    ".PTS........TTBP",
    "..PTS......TTSP.",
    "...PTS....TTSP..",
    "....PTS..TTSP...",
    ".....PTSTTSP....",
    "......PPPP......",
  ],
} as const;

/**
 * 20x14 px. Kirana pickup delivery van.
 * Primary usage: Delivery orders & vehicle tracking.
 */
export const truck: SpriteData = {
  name: "truck",
  width: 20,
  height: 14,
  description: "Kirana store delivery mini-truck",
  grid: [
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
} as const;

/**
 * 16x16 px. Cardboard package carton with shipping label.
 * Primary usage: Orders empty state & stock packages.
 */
export const box: SpriteData = {
  name: "box",
  width: 16,
  height: 16,
  description: "Cardboard package box with tape and shipping label",
  grid: [
    "...PPPPPPPPPP...",
    "..PTTTTTTTTTTP..",
    ".PTTTTMMMMTTTTP.",
    "PPPPPPPPPPPPPPPP",
    "PTTTTTMMMMTTTTTP",
    "PTTTTTMMMMTTTTTP",
    "PTTTTTMMMMTTTTTP",
    "PTTWWPMMMMTTTTTP",
    "PTTWPPMMMMTTTTTP",
    "PTTTTTMMMMTTTTTP",
    "PTTTTTMMMMTTTTTP",
    "PTTTTTMMMMTTTTTP",
    "PTTTTTMMMMTTTTTP",
    "PTTTTTMMMMTTTTTP",
    "PSSSSSSSSSSSSSSP",
    "PPPPPPPPPPPPPPPP",
  ],
} as const;

/**
 * 16x16 px. Ascending 3-bar performance chart.
 * Primary usage: Reports empty state & financial analytics.
 */
export const chartBars: SpriteData = {
  name: "chart_bars",
  width: 16,
  height: 16,
  description: "Ascending financial data bar chart",
  grid: [
    "P...............",
    "P...............",
    "P..........ggP..",
    "P..........ggP..",
    "P..........ggP..",
    "P.....SSP..ggP..",
    "P.....SSP..ggP..",
    "P.....SSP..ggP..",
    "P.....SSP..ggP..",
    "P.GGP.SSP..ggP..",
    "P.GGP.SSP..ggP..",
    "P.GGP.SSP..ggP..",
    "P.GGP.SSP..ggP..",
    "P.GGP.SSP..ggP..",
    "PPPPPPPPPPPPPPPP",
    "................",
  ],
} as const;

/**
 * 12x18 px. Smartphone with notification bubble.
 * Primary usage: WhatsApp reminders & customer link.
 */
export const phone: SpriteData = {
  name: "phone",
  width: 12,
  height: 18,
  description: "Smartphone screen showing messaging chat bubble",
  grid: [
    "..PPPPPPPP..",
    ".PSSSSSSSSP.",
    ".PS..PP..SP.",
    ".PSWWWWWWSP.",
    ".PSWWWWWWSP.",
    ".PSWgggggSP.",
    ".PSWgggggSP.",
    ".PSWgWgggSP.",
    ".PSWWggWWSP.",
    ".PSWWWWWWSP.",
    ".PSWWWWWWSP.",
    ".PSWMMMMWSP.",
    ".PSWMMMMWSP.",
    ".PSWWWWWWSP.",
    ".PSWWWWWWSP.",
    ".PS..PP..SP.",
    ".PSSSSSSSSP.",
    "..PPPPPPPP..",
  ],
} as const;

/**
 * 16x10 px. Brass security key.
 * Primary usage: Two-factor TOTP & device authorization.
 */
export const key: SpriteData = {
  name: "key",
  width: 16,
  height: 10,
  description: "Brass key with rounded bow and security ward bits",
  grid: [
    "....oooo........",
    "..oohhyyoo......",
    ".oohyyyyyyoooooo",
    ".ooh..yyyyoyyyyo",
    ".ooh..yyyyoyyyyo",
    ".ooyyyyyyyoyyyyo",
    "..ooyyyyoo.oy..o",
    "....oooo...oy..o",
    "...........oooo.",
    "................",
  ],
} as const;

/**
 * 16x16 px. QR Code finder frame.
 * Primary usage: Shop QR poster & customer linking.
 */
export const qrFrame: SpriteData = {
  name: "qr_frame",
  width: 16,
  height: 16,
  description: "QR Code pattern with position finder boxes",
  grid: [
    "PPPPPPPPPPPPPPPP",
    "P.PPPP...PPPP..P",
    "P.P..P.P.P..P..P",
    "P.P..P...P..P.PP",
    "P.PPPP...PPPP..P",
    "P......P.......P",
    "PP.P.P.P.P.P.P.P",
    "P...P...P...P..P",
    "P.P...P...P...PP",
    "PP.P.P.P.P.P.P.P",
    "P......P.......P",
    "P.PPPP...P.P.P.P",
    "P.P..P.P...P...P",
    "P.P..P...P.P.P.P",
    "P.PPPP.P...P...P",
    "PPPPPPPPPPPPPPPP",
  ],
} as const;

/**
 * 12x16 px. Sand hourglass timer.
 * Primary usage: Overdue debt warning & pending approvals.
 */
export const hourglass: SpriteData = {
  name: "hourglass",
  width: 12,
  height: 16,
  description: "Glass hourglass with falling sand grains",
  grid: [
    "PPPPPPPPPPPP",
    "PSSSSSSSSSSP",
    ".PMMMMMMMMP.",
    ".Pyyyyyyyyo.",
    "..Pyyyyyyo..",
    "...Pyyyyo...",
    "....PyoP....",
    "....PyoP....",
    "...P.yo.P...",
    "..P..yo..P..",
    ".P..yyyy..P.",
    ".P.yyyyyyoP.",
    "P.oyyyyyyyoP",
    "PMMMMMMMMMMP",
    "PSSSSSSSSSSP",
    "PPPPPPPPPPPP",
  ],
} as const;

/**
 * 16x16 px. Magnifying glass with glint.
 * Primary usage: Fuzzy search & filter query states.
 */
export const magnifier: SpriteData = {
  name: "magnifier",
  width: 16,
  height: 16,
  description: "Magnifying inspection glass with lens glint",
  grid: [
    "...PPPPPP.......",
    "..PWWWWWPP......",
    ".PWW..WWWP......",
    ".PW....WWP......",
    "PWW.....WWP.....",
    "PWW.....WWP.....",
    "PWW.....WWP.....",
    ".PW....WWP......",
    ".PWW..WWPP......",
    "..PWWWWWPPPP....",
    "...PPPPP..PSSP..",
    "..........PSSTP.",
    "...........PSSTP",
    "............PSST",
    ".............PPP",
    "................",
  ],
} as const;

/**
 * 16x16 px. Sharpened ledger pencil.
 * Primary usage: Transaction notes, inline edit.
 */
export const pencil: SpriteData = {
  name: "pencil",
  width: 16,
  height: 16,
  description: "Sharpened graphite pencil with red eraser and ferrule",
  grid: [
    "..............PP",
    "............PrrP",
    "...........PrrP.",
    "..........PMMTP.",
    ".........PMMTP..",
    "........PyyToP..",
    ".......PyyToP...",
    "......PyyToP....",
    ".....PyyToP.....",
    "....PyyToP......",
    "...PBBToP.......",
    "..PBBToP........",
    ".PPSToP.........",
    ".PPPToP.........",
    "PP.PPP..........",
    "................",
  ],
} as const;

/**
 * 14x16 px. Pennant flag on pole.
 * Primary usage: Milestone completion & customer priority tags.
 */
export const flag: SpriteData = {
  name: "flag",
  width: 14,
  height: 16,
  description: "Green milestone pennant flag on flagpole",
  grid: [
    ".yy...........",
    ".yy...........",
    ".PPggggggggggP",
    ".PPggggggggggP",
    ".PPggWWggggggP",
    ".PPggWWgggggP.",
    ".PPggggggggP..",
    ".PPgggggggP...",
    ".PPggggggP....",
    ".PPgggggggP...",
    ".PPggggggggP..",
    ".PPggggggggggP",
    ".PPPPPPPPPPPPP",
    ".PP...........",
    ".PP...........",
    "PPPP..........",
  ],
} as const;

/**
 * 16x22 px. Respectful, dignified Pakistani kirana store owner.
 * Primary usage: Staff empty state, store profile, welcome moment.
 */
export const shopkeeper: SpriteData = {
  name: "shopkeeper",
  width: 16,
  height: 22,
  description: "Dignified Pakistani kirana storekeeper in traditional waistcoat",
  grid: [
    ".....PPPPPP.....",
    "....PWWWWWWP....",
    "....PWWWWWWP....",
    "....PPTTTTPP....",
    "...PToTTTToTP...",
    "...PToTTTToTP...",
    "...PTTTTTTTTP...",
    "...PPTTTTTTP....",
    "....PPTTTTP.....",
    ".....PPPP.......",
    "...PPPPPPPPPP...",
    "..PPPPWWWWPPPP..",
    ".PPPPPWWWWPPPPP.",
    ".PPPPPWWWWPPPPP.",
    ".PPPPPWWWWPPPPP.",
    ".PPPPPWWWWPPPPP.",
    "..PPPPWWWWPPPP..",
    "...PPPWWWWPPP...",
    "...PPPWWWWPPP...",
    "...PPPWWWWPPP...",
    "...PPPPPPPPPP...",
    "................",
  ],
} as const;

/**
 * 18x18 px. Step 1 illustration: Customer list with status indicators.
 * Primary usage: Landing page "How it works" section.
 */
export const customerList: SpriteData = {
  name: "customer_list",
  width: 18,
  height: 18,
  description: "Customer khata list with status indicators",
  grid: [
    "..PPPPPPPPPPPPPP..",
    ".PWWWWWWWWWWWWWWP.",
    ".PWPPPPPPPPPPPPWP.",
    ".PWWWWWWWWWWWWWWP.",
    ".PWggWPPPPPPPPWWP.",
    ".PWggWMMMMMMMMWWP.",
    ".PWWWWWWWWWWWWWWP.",
    ".PWrrWPPPPPPPPWWP.",
    ".PWrrWMMMMMMMMWWP.",
    ".PWWWWWWWWWWWWWWP.",
    ".PWyyWPPPPPPPPWWP.",
    ".PWyyWMMMMMMMMWWP.",
    ".PWWWWWWWWWWWWWWP.",
    ".PWggWPPPPPPPPWWP.",
    ".PWggWMMMMMMMMWWP.",
    ".PWWWWWWWWWWWWWWP.",
    ".PBBBBBBBBBBBBBBP.",
    "..PPPPPPPPPPPPPP..",
  ],
} as const;

/**
 * 18x16 px. Step 2 illustration: Open ledger book with brass coin.
 * Primary usage: Landing page "How it works" section.
 */
export const ledgerCoin: SpriteData = {
  name: "ledger_coin",
  width: 18,
  height: 16,
  description: "Open ledger book with Pakistani brass coin",
  grid: [
    "..................",
    "..................",
    "...........oooo...",
    "..........ohhyyo..",
    "PPPPPPPP.ohhyyyyo.",
    "PWWWWWWPPohyyyyyo.",
    "PWMMMMWPWoyyyyyyo.",
    "PWWWWWWPPoyyyyyyo.",
    "PWMMMMWPPWoyyyyoP.",
    "PWWWWWWPPWWooooWP.",
    "PWMMMMWPPWMMMMMWP.",
    "PWWWWWWPPWWWWWWWP.",
    "PWMMMMWPPWMMMMMWP.",
    "PWWWWWWPPWWWWWWWP.",
    "PPPPPPPPPPPPPPPPP.",
    "..................",
  ],
} as const;

/**
 * 18x16 px. Step 3 illustration: Reminder bell paired with receipt envelope.
 * Primary usage: Landing page "How it works" section.
 */
export const bellEnvelope: SpriteData = {
  name: "bell_envelope",
  width: 18,
  height: 16,
  description: "Notification bell with receipt envelope",
  grid: [
    "....PP............",
    "...PyyP...........",
    "..PyyyyP..........",
    "..PyhhhyP.........",
    "..PyyyyyP.........",
    ".PyyyyyyyP........",
    ".PPPPPPPPP........",
    "....PooP.PPPPPPPP.",
    "........PWPWWWWPWP",
    "........PWWPWWPWWP",
    "........PWWWPPWWWP",
    "........PWWWWWWWWP",
    "........PMMMMMMMMP",
    "........PPPPPPPPPP",
    "..................",
    "..................",
  ],
} as const;
