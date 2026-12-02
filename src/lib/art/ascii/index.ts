/**
 * KKGS Khata — ASCII Art Catalog
 * Canonical specifications from CONTRACT-008-ART-CATALOG section 5 & MASTER.md section 6.5.
 *
 * All scenes are verified to be strictly rectangular arrays of lines.
 */

export interface AsciiScene {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly lines: readonly string[];
  readonly label: string;
}

/**
 * 5.1 System Wordmark
 * 27x5 characters. KKGS logo-adjacent decorative element.
 */
export const wordmark: readonly string[] = [
  "#   #  #   #   ###    #### ",
  "#  #   #  #   #      #     ",
  "###    ###    # ###   ###  ",
  "#  #   #  #   #   #      # ",
  "#   #  #   #   ###   ####  ",
] as const;

/**
 * 404 Not Found Scene: Closed kirana shop shelf sign
 * 26x6 characters.
 */
export const scene404: AsciiScene = {
  name: "scene_404",
  width: 26,
  height: 6,
  label: "404 Page Not Found — Closed shelf sign",
  lines: [
    "+------------------------+",
    "|      [ CLOSED ]        |",
    "|  THIS PAGE IS NOT ON   |",
    "|       OUR SHELF        |",
    "+------------------------+",
    "         |      |         ",
  ],
} as const;

/**
 * 500 Server Error Scene: Warning caution beacon / broken scale fulcrum
 * 18x6 characters.
 */
export const scene500: AsciiScene = {
  name: "scene_500",
  width: 18,
  height: 6,
  label: "500 Server Error — System caution beacon",
  lines: [
    "       / \\        ",
    "      /   \\       ",
    "     / === \\      ",
    "    [!]   [!]     ",
    "   -------------  ",
    "     \\_______/    ",
  ],
} as const;

/**
 * Offline Scene: Disconnected data cables / plugs
 * 16x4 characters.
 */
export const sceneOffline: AsciiScene = {
  name: "scene_offline",
  width: 16,
  height: 4,
  label: "Offline — Disconnected network plugs",
  lines: [
    "   [==]----(o)  ",
    "                ",
    "   (o)----[==]  ",
    "   DISCONNECTED ",
  ],
} as const;

/**
 * Maintenance Scene: Kirana pulled-down shop roller shutter
 * 26x5 characters.
 */
export const sceneMaintenance: AsciiScene = {
  name: "scene_maintenance",
  width: 26,
  height: 5,
  label: "Maintenance Mode — Store roller shutter down",
  lines: [
    "==========================",
    "|  ||||  ||||  ||||  |||||",
    "|  ||||  ||||  ||||  |||||",
    "|       MAINTENANCE      |",
    "==========================",
  ],
} as const;

/**
 * Spinner Frame Sequences
 */
export const asciiSpinners = ["|", "/", "-", "\\"] as const;

export const brailleSpinners = [
  "⠋",
  "⠙",
  "⠹",
  "⠸",
  "⠼",
  "⠴",
  "⠦",
  "⠧",
  "⠇",
  "⠏",
] as const;

export const dotSpinners = [
  ".  ",
  ".. ",
  "...",
  "   ",
] as const;

/**
 * Section Dividers
 */
export const dividers = {
  dash: "-- -- -- -- -- -- -- -- -- --",
  doubleDash: "=== === === === === === === ===",
  dots: "· · · · · · · · · · · · · · ·",
  receipt: "+------------------------------+",
} as const;

export const divider = dividers.dash;

/**
 * Feature Card Corner Brackets
 */
export const cornerBracket = {
  topLeft: ["+--", "|  "],
  topRight: ["--+", "  |"],
  bottomLeft: ["|  ", "+--"],
  bottomRight: ["  |", "--+"],
} as const;

/**
 * Footer Wordmark Banner (33x7 rectangular ASCII scene)
 */
export const wordmarkBanner: AsciiScene = {
  name: "wordmark_banner",
  width: 33,
  height: 7,
  label: "KKGS Khata ASCII wordmark banner",
  lines: [
    "+-------------------------------+",
    "|  #   #  #   #   ###    ####   |",
    "|  #  #   #  #   #      #       |",
    "|  ###    ###    # ###   ###    |",
    "|  #  #   #  #   #   #      #   |",
    "|  #   #  #   #   ###   ####    |",
    "+-------------------------------+",
  ],
} as const;

/**
 * Loading Bar Animation Frames (27 chars each)
 */
export const loadingBarFrames: readonly string[] = [
  "[####----------------]  20%",
  "[########------------]  40%",
  "[############--------]  60%",
  "[################----]  80%",
  "[####################] 100%",
] as const;

export const loadingBar = loadingBarFrames;

/**
 * Formats an ASCII tabular progress bar with integer fill.
 * E.g. [##########----------] 50%
 */
export function formatProgressBar(
  percent: number,
  width: number = 20
): string {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const filledCount = Math.round((clamped / 100) * width);
  const emptyCount = Math.max(0, width - filledCount);
  const bar = "#".repeat(filledCount) + "-".repeat(emptyCount);
  return `[${bar}] ${clamped}%`;
}

/**
 * Receipt Formatting Helpers
 */
export const receiptBorder = {
  top: "+------------------------------+",
  header: "|      KKGS KHATA RECEIPT      |",
  subdivider: "| - - - - - - - - - - - - - -  |",
  divider: "+------------------------------+",
  bottom: "+------------------------------+",
} as const;

/**
 * Formats a single receipt row inside borders: | LABEL          VAL |
 */
export function formatReceiptRow(
  label: string,
  value: string,
  totalWidth: number = 32
): string {
  // inner width between borders is totalWidth - 4 (e.g. "| " and " |")
  const innerWidth = totalWidth - 4;
  const labelMax = Math.max(0, innerWidth - value.length - 1);
  const truncatedLabel = label.length > labelMax ? label.slice(0, labelMax) : label;
  const spaces = Math.max(1, innerWidth - truncatedLabel.length - value.length);
  return `| ${truncatedLabel}${" ".repeat(spaces)}${value} |`;
}

/**
 * Terminal Demo Script for landing page interactive strip
 */
export const terminalDemoLines: readonly string[] = [
  "> kkgs add-entry --customer \"Ahmed Ali\" --type udhaar --amount 2500",
  "[OK] Recorded +Rs 2,500 udhaar for Ahmed Ali",
  "[OK] Previous: Rs 4,200  ->  New Balance: Rs 6,700",
  "[OK] Sending receipt via WhatsApp & Email...",
  "+------------------------------------+",
  "| KKGS KHATA - TRANSACTION RECEIPT   |",
  "| Customer: Ahmed Ali                |",
  "| Amount:   Rs 2,500                 |",
  "| Balance:  Rs 6,700                 |",
  "+------------------------------------+",
] as const;

export const terminalDemo: AsciiScene = {
  name: "terminal_demo",
  width: 67,
  height: 10,
  label: "Sample KKGS Khata ledger entry terminal output",
  lines: terminalDemoLines.map((line) => line.padEnd(67, " ")),
} as const;

export const ASCII_SCENES = {
  wordmark,
  wordmark_banner: wordmarkBanner,
  wordmarkBanner,
  terminal_demo: terminalDemo,
  terminalDemo,
  scene_404: scene404,
  scene404,
  scene_500: scene500,
  scene500,
  scene_offline: sceneOffline,
  sceneOffline,
  scene_maintenance: sceneMaintenance,
  sceneMaintenance,
} as const;
