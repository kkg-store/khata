/**
 * KKGS Khata — Pixel Art Palette & Token Map
 * Based on CONTRACT-008-ART-CATALOG and MASTER.md section 6.3.
 *
 * Strictly controlled 12-color palette + transparent '.'
 */

export const PALETTE = {
  P: "#2C423F", // Pine - Deep brand text, outlines, primary borders
  S: "#4C5B61", // Slate - Secondary outlines, subtle shading
  G: "#829191", // Sage - Muted structural details, tertiary fills
  T: "#949B96", // Stone - Soft borders, neutral accents
  M: "#C5C5C5", // Mist - Light dividers, receipt paper folds
  W: "#FFFFFF", // White - Paper highlights, eye whites
  B: "#F6F7F6", // Paper - Card background base, canvas fill
  g: "#2F7A5C", // Green - Success moments, payment received, checkmarks
  r: "#A4473A", // Brick - Danger, udhaar given, overdue warning
  y: "#B8923A", // Brass - Gold/brass coin face
  o: "#7A5A1E", // Brass Dark - Brass coin shadow & bevel
  h: "#E8D08A", // Brass Light - Brass coin reflection highlight
  ".": "transparent",
} as const;

export type PaletteToken = keyof typeof PALETTE;
export type PaletteColorMap = Record<string, string>;

/** Check if a character is a valid palette token */
export function isPaletteToken(char: string): char is PaletteToken {
  return char in PALETTE;
}

export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
}

/**
 * Optimizes sprite grid by merging consecutive horizontal pixels
 * of the same color into a single SVG rectangle (Run-Length Encoding).
 * Reduces SVG DOM elements by 65-80%.
 */
export function gridToMergedRuns(
  grid: readonly string[],
  paletteMap: PaletteColorMap = PALETTE
): PixelRect[] {
  const rects: PixelRect[] = [];
  const height = grid.length;

  for (let y = 0; y < height; y++) {
    const row = grid[y];
    const rowLen = row.length;
    let x = 0;

    while (x < rowLen) {
      const token = row[x];
      let run = 1;

      while (x + run < rowLen && row[x + run] === token) {
        run++;
      }

      if (token !== ".") {
        const color = paletteMap[token] || PALETTE[token as PaletteToken];
        if (color && color !== "transparent") {
          rects.push({
            x,
            y,
            width: run,
            height: 1,
            fill: color,
          });
        }
      }

      x += run;
    }
  }

  return rects;
}
