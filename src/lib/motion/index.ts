// KKGS Khata — Motion Specification (MASTER 5.5, 14)
import type { Transition, Variants } from "motion/react";

export const MOTION_DURATIONS = {
  instant: 0.08,
  fast: 0.15,
  base: 0.25,
  slow: 0.40,
  page: 0.50,
} as const;

export const MOTION_EASINGS = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  // Alias
  easeOut: [0.22, 1, 0.36, 1] as const,
  easeInOut: [0.65, 0, 0.35, 1] as const,
};

export const MOTION_SPRINGS = {
  snappy: {
    type: "spring",
    stiffness: 380,
    damping: 32,
  } as Transition,
  gentle: {
    type: "spring",
    stiffness: 180,
    damping: 24,
  } as Transition,
};

export const MOTION_STAGGERS = {
  item: 0.04, // 40ms stagger between siblings (max 8 items)
  fast: 0.04,
  base: 0.04,
};

/**
 * Creates a CSS steps() timing function for authentic pixel sprite animations.
 */
export function pixelSteps(frameCount: number): string {
  return `steps(${frameCount})`;
}

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASINGS.out,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: MOTION_DURATIONS.fast },
  },
};

export const fadeInVariant: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASINGS.out,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATIONS.fast },
  },
};

export const scaleInVariant: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: MOTION_SPRINGS.snappy,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: MOTION_DURATIONS.fast },
  },
};

export function getSlideInVariant(
  direction: "left" | "right" | "top" | "bottom" = "left",
  isRtl = false
): Variants {
  let effectiveDir = direction;
  if (isRtl) {
    if (direction === "left") effectiveDir = "right";
    else if (direction === "right") effectiveDir = "left";
  }

  let offset = { x: 0, y: 0 };
  if (effectiveDir === "left") offset.x = -24;
  else if (effectiveDir === "right") offset.x = 24;
  else if (effectiveDir === "top") offset.y = -24;
  else if (effectiveDir === "bottom") offset.y = 24;

  return {
    hidden: { opacity: 0, ...offset },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: MOTION_SPRINGS.snappy,
    },
    exit: {
      opacity: 0,
      x: -offset.x / 2,
      y: -offset.y / 2,
      transition: { duration: MOTION_DURATIONS.fast },
    },
  };
}

export const staggerContainerVariant: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: MOTION_STAGGERS.item,
    },
  },
};
