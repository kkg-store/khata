/**
 * KKGS Khata — Sprite Type Definitions
 */

import type { PaletteColorMap } from "../palette";

export interface SpriteData {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly grid: readonly string[];
  readonly description?: string;
  readonly customPalette?: PaletteColorMap;
}

export interface AnimatedSpriteData {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly frames: readonly (readonly string[])[];
  readonly fps?: number;
  readonly description?: string;
  readonly customPalette?: PaletteColorMap;
}

export type AnySprite = SpriteData | AnimatedSpriteData;

export function isAnimatedSprite(sprite: AnySprite): sprite is AnimatedSpriteData {
  return "frames" in sprite && Array.isArray(sprite.frames);
}
