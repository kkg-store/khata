From: pixel-ascii-artist   To: design-system   Date: 2026-11-30
Need: Integrate PixelSprite, AsciiArt, and the pixel/ASCII art catalog into the design system gallery at /admin/design-system.
Why: The gallery must showcase every component, sprite, and ASCII scene with all states and RTL/reduced-motion support.
Exact change: Import `{ PixelSprite, AsciiArt }` from `@/components/art` (or `@kkgs/ui/art`), and `{ SPRITES, ASCII_SCENES, PALETTE }` from `@/lib/art` (or `@kkgs/tokens`). Render the pixel sprite gallery and ASCII scenes gallery sections.
Blocking: no
