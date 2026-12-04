"use client";

import { useEffect, useState } from "react";
import type { DeviceTier, MotionLevel } from "../../packages/tokens/motion";
export type { DeviceTier, MotionLevel };

export interface MotionState {
  level: MotionLevel;
  tier: DeviceTier;
  isRtl: boolean;
  dir: "ltr" | "rtl";
  isTestMode: boolean;
}

export function useMotion(preferredLevel?: MotionLevel): MotionState {
  const [state, setState] = useState<MotionState>({
    level: preferredLevel ?? "full",
    tier: "high",
    isRtl: false,
    dir: "ltr",
    isTestMode: false,
  });

  useEffect(() => {
    const html = document.documentElement;
    const dir = html.dir === "rtl" ? "rtl" : "ltr";
    const isTestMode =
      new URLSearchParams(window.location.search).get("motion") === "test";
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const level: MotionLevel = isTestMode
      ? "off"
      : preferredLevel ?? (prefersReduced ? "reduced" : "full");

    const cores = navigator.hardwareConcurrency ?? 4;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
        ?.saveData ?? false;

    const tier: DeviceTier =
      saveData || cores <= 2 || mem <= 2 ? "low" : cores <= 4 ? "mid" : "high";

    html.setAttribute("data-motion", level);
    setState({ level, tier, isRtl: dir === "rtl", dir, isTestMode });
  }, [preferredLevel]);

  return state;
}
