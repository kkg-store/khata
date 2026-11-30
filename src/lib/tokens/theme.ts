// KKGS Khata — Design System Theme Tokens & Dimensions (MASTER 5.4)

export const KKGS_SPACING = {
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
  20: "80px",
  24: "96px",
} as const;

export const KKGS_RADII = {
  card: "16px",
  control: "10px",
  chip: "9999px",
  dialog: "20px",
  pixel: "0px", // Square corners for pixel elements
} as const;

export const KKGS_SHADOWS = {
  sm: "0 1px 2px rgba(44, 66, 63, 0.06)",
  md: "0 8px 24px rgba(44, 66, 63, 0.10)",
  pixel: "3px 3px 0 0 #2C423F", // Hard pixel shadow for retro accents
} as const;

export const KKGS_TOUCH_TARGET = {
  mobileMin: "44px",
  desktopMin: "40px",
} as const;

export const KKGS_Z_INDEX = {
  base: 0,
  sticky: 10,
  header: 20,
  drawer: 30,
  modal: 40,
  toast: 50,
  commandPalette: 60,
} as const;
