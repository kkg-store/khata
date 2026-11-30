/**
 * Export Script for KKGS Khata App Icon
 * Generates crisp SVG icon masters at all Android launcher and notification sizes.
 * Target directories:
 * - packages/tokens/pixel/out/
 * - public/icons/
 */

import fs from "node:fs";
import path from "node:path";
import { appIcon, appIconSolid, appIconMonochrome, ANDROID_ICON_SIZES } from "../src/lib/art/sprites/app-icon";
import { PALETTE, gridToMergedRuns } from "../src/lib/art/palette";

function spriteToSvg(
  grid: readonly string[],
  size: number,
  paletteMap: Record<string, string> = PALETTE
): string {
  const width = grid[0].length;
  const height = grid.length;
  const runs = gridToMergedRuns(grid, paletteMap);

  const rectsXml = runs
    .map(
      (r) =>
        `  <rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="${r.fill}" />`
    )
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${size}" height="${size}" shape-rendering="crispEdges">
${rectsXml}
</svg>`;
}

const outDirs = [
  path.join(process.cwd(), "packages", "tokens", "pixel", "out"),
  path.join(process.cwd(), "public", "icons"),
];

for (const outDir of outDirs) {
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // Export each Android size
  for (const { name, size } of ANDROID_ICON_SIZES) {
    const svgPath = path.join(outDir, `icon-${name}.svg`);
    fs.writeFileSync(svgPath, spriteToSvg(appIcon.grid, size), "utf-8");
  }

  // Export standard PWA icons: 192, 512, maskable, monochrome
  fs.writeFileSync(
    path.join(outDir, "icon-192.svg"),
    spriteToSvg(appIconSolid.grid, 192),
    "utf-8"
  );
  fs.writeFileSync(
    path.join(outDir, "icon-512.svg"),
    spriteToSvg(appIconSolid.grid, 512),
    "utf-8"
  );
  fs.writeFileSync(
    path.join(outDir, "icon-maskable.svg"),
    spriteToSvg(appIconSolid.grid, 512),
    "utf-8"
  );
  fs.writeFileSync(
    path.join(outDir, "icon-monochrome.svg"),
    spriteToSvg(appIconMonochrome.grid, 48),
    "utf-8"
  );
}

console.log("App icons exported successfully to packages/tokens/pixel/out and public/icons");
