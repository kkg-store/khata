/**
 * Verification Script for KKGS Khata Pixel and ASCII Art
 * Checks:
 * - Rectangular dimensions (all rows match sprite width)
 * - Exact height matches row count
 * - All sprite character tokens are valid members of the 12-color palette
 * - All animated sequences have >= 2 frames with uniform dimensions
 * - All ASCII scenes are strictly rectangular
 * - Run-Length Encoding (RLE) merges runs without data loss or pixel overlap
 */

import { PALETTE, isPaletteToken, gridToMergedRuns } from "../src/lib/art/palette";
import { SPRITES, isAnimatedSprite } from "../src/lib/art/sprites";
import { ASCII_SCENES, wordmark } from "../src/lib/art/ascii";

interface VerificationError {
  item: string;
  field: string;
  message: string;
}

const errors: VerificationError[] = [];
let checkedSpritesCount = 0;
let checkedFramesCount = 0;
let checkedAsciiScenesCount = 0;

console.log("=== Verifying KKGS Khata Pixel Art Catalog ===");

const spriteKeys = Object.keys(SPRITES);
const uniqueSprites = new Set(Object.values(SPRITES));

for (const sprite of uniqueSprites) {
  checkedSpritesCount++;
  const name = sprite.name;

  if (typeof sprite.width !== "number" || sprite.width <= 0) {
    errors.push({ item: name, field: "width", message: `Invalid width: ${sprite.width}` });
  }
  if (typeof sprite.height !== "number" || sprite.height <= 0) {
    errors.push({ item: name, field: "height", message: `Invalid height: ${sprite.height}` });
  }

  if (isAnimatedSprite(sprite)) {
    if (!Array.isArray(sprite.frames) || sprite.frames.length < 2) {
      errors.push({
        item: name,
        field: "frames",
        message: `Animated sprite must have at least 2 frames, found ${sprite.frames?.length}`,
      });
      continue;
    }

    sprite.frames.forEach((frame: readonly string[], frameIdx: number) => {
      checkedFramesCount++;
      if (frame.length !== sprite.height) {
        errors.push({
          item: `${name}[frame ${frameIdx}]`,
          field: "height",
          message: `Frame row count ${frame.length} != sprite.height ${sprite.height}`,
        });
      }

      frame.forEach((row: string, rowIdx: number) => {
        if (row.length !== sprite.width) {
          errors.push({
            item: `${name}[frame ${frameIdx}, row ${rowIdx}]`,
            field: "width",
            message: `Row width ${row.length} != sprite.width ${sprite.width}. Content: "${row}"`,
          });
        }

        for (let col = 0; col < row.length; col++) {
          const char = row[col];
          if (!isPaletteToken(char)) {
            errors.push({
              item: `${name}[frame ${frameIdx}, row ${rowIdx}, col ${col}]`,
              field: "palette",
              message: `Unknown palette token '${char}'`,
            });
          }
        }
      });
    });
  } else {
    // Static sprite
    checkedFramesCount++;
    if (sprite.grid.length !== sprite.height) {
      errors.push({
        item: name,
        field: "height",
        message: `Grid row count ${sprite.grid.length} != sprite.height ${sprite.height}`,
      });
    }

    sprite.grid.forEach((row, rowIdx) => {
      if (row.length !== sprite.width) {
        errors.push({
          item: `${name}[row ${rowIdx}]`,
          field: "width",
          message: `Row width ${row.length} != sprite.width ${sprite.width}. Content: "${row}"`,
        });
      }

      for (let col = 0; col < row.length; col++) {
        const char = row[col];
        if (!isPaletteToken(char)) {
          errors.push({
            item: `${name}[row ${rowIdx}, col ${col}]`,
            field: "palette",
            message: `Unknown palette token '${char}'`,
          });
        }
      }
    });

    // Test RLE reconstruction
    const runs = gridToMergedRuns(sprite.grid, PALETTE);
    let reconstructedPixelCount = 0;
    for (const run of runs) {
      reconstructedPixelCount += run.width;
      if (run.y >= sprite.height || run.x + run.width > sprite.width) {
        errors.push({
          item: name,
          field: "rle",
          message: `Run out of bounds: x=${run.x}, y=${run.y}, width=${run.width}`,
        });
      }
    }

    let nonTransparentPixels = 0;
    for (const row of sprite.grid) {
      for (const char of row) {
        if (char !== ".") nonTransparentPixels++;
      }
    }

    if (reconstructedPixelCount !== nonTransparentPixels) {
      errors.push({
        item: name,
        field: "rle",
        message: `RLE pixel count mismatch: reconstructed ${reconstructedPixelCount} != expected ${nonTransparentPixels}`,
      });
    }
  }
}

console.log(`Checked ${checkedSpritesCount} unique sprites (${checkedFramesCount} total grids/frames).`);

console.log("\n=== Verifying KKGS Khata ASCII Art Catalog ===");

// Verify wordmark
const wordmarkWidth = wordmark[0].length;
wordmark.forEach((line, idx) => {
  if (line.length !== wordmarkWidth) {
    errors.push({
      item: "wordmark",
      field: "width",
      message: `Line ${idx} length ${line.length} != ${wordmarkWidth}`,
    });
  }
});
console.log(`Wordmark verified: ${wordmarkWidth}x${wordmark.length}`);

// Verify scenes
const uniqueScenes = new Set(
  Object.values(ASCII_SCENES).filter((s): s is any => typeof s === "object" && "lines" in s)
);

for (const scene of uniqueScenes) {
  checkedAsciiScenesCount++;
  if (scene.lines.length !== scene.height) {
    errors.push({
      item: scene.name,
      field: "height",
      message: `Line count ${scene.lines.length} != scene.height ${scene.height}`,
    });
  }

  scene.lines.forEach((line: string, lineIdx: number) => {
    if (line.length !== scene.width) {
      errors.push({
        item: `${scene.name}[line ${lineIdx}]`,
        field: "width",
        message: `Line length ${line.length} != scene.width ${scene.width}. Line: "${line}"`,
      });
    }
  });
}

console.log(`Checked ${checkedAsciiScenesCount} ASCII scenes.`);

if (errors.length > 0) {
  console.error(`\nFAILED: Found ${errors.length} verification errors:`);
  errors.forEach((err) => {
    console.error(` - [${err.item}] ${err.field}: ${err.message}`);
  });
  process.exit(1);
} else {
  console.log("\nSUCCESS: All pixel sprites and ASCII scenes are strictly rectangular and match the palette map!");
  process.exit(0);
}
