import type { Transition, Variants } from "motion/react";

export const MOTION_DURATIONS = {
  fast: 0.15,
  base: 0.25,
  slow: 0.45,
  page: 0.6,
} as const;

export const MOTION_EASINGS = {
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
  fast: 0.04,
  base: 0.06,
};

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASINGS.easeOut,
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
    transition: { duration: MOTION_DURATIONS.base, ease: MOTION_EASINGS.easeOut },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATIONS.fast },
  },
};

export const scaleInVariant: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: MOTION_SPRINGS.snappy,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: MOTION_DURATIONS.fast },
  },
};

export function getSlideInVariant(direction: "left" | "right" = "left", isRtl = false): Variants {
  const effectiveDir = isRtl ? (direction === "left" ? "right" : "left") : direction;
  const offset = effectiveDir === "left" ? -24 : 24;
  return {
    hidden: { opacity: 0, x: offset },
    visible: {
      opacity: 1,
      x: 0,
      transition: MOTION_SPRINGS.snappy,
    },
    exit: {
      opacity: 0,
      x: -offset / 2,
      transition: { duration: MOTION_DURATIONS.fast },
    },
  };
}

export const staggerContainerVariant: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: MOTION_STAGGERS.base,
    },
  },
};

export const cardHoverTransition: Transition = {
  duration: MOTION_DURATIONS.fast,
  ease: MOTION_EASINGS.easeOut,
};
