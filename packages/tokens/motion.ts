export const duration = {
  instant: 0.08,
  fast: 0.15,
  base: 0.25,
  slow: 0.4,
  page: 0.5,
} as const;

export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const spring = {
  snappy: { type: "spring", stiffness: 380, damping: 32 },
  gentle: { type: "spring", stiffness: 180, damping: 24 },
} as const;

export const pixelFps = {
  slow: 6,
  normal: 8,
  fast: 12,
} as const;

export type MotionLevel = "full" | "reduced" | "off";
export type DeviceTier = "high" | "mid" | "low";

export const stagger = {
  step: 0.04,
  max: 8,
} as const;
