"use client";

import { useEffect, useState } from "react";

export type MotionLevel = "full" | "reduced" | "off";

export function useMotionPreference() {
  const [motionLevel, setMotionLevel] = useState<MotionLevel>("full");
  const [isLowPowerOrSaveData, setIsLowPowerOrSaveData] = useState(false);

  useEffect(() => {
    // Check manual user preference from localStorage
    const saved = localStorage.getItem("kkgs_motion_pref") as MotionLevel | null;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updatePreference = () => {
      if (saved === "off" || saved === "reduced") {
        setMotionLevel(saved);
      } else if (mediaQuery.matches) {
        setMotionLevel("reduced");
      } else {
        setMotionLevel("full");
      }
    };

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    // Detect Save-Data or low memory
    const nav = navigator as unknown as {
      connection?: { saveData?: boolean; effectiveType?: string };
      deviceMemory?: number;
    };
    if (
      nav.connection?.saveData ||
      nav.connection?.effectiveType === "2g" ||
      (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2)
    ) {
      setIsLowPowerOrSaveData(true);
    }

    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  const setPreference = (level: MotionLevel) => {
    setMotionLevel(level);
    localStorage.setItem("kkgs_motion_pref", level);
  };

  const isReduced = motionLevel === "reduced" || motionLevel === "off" || isLowPowerOrSaveData;

  return {
    motionLevel,
    isReduced,
    isOff: motionLevel === "off",
    isLowPowerOrSaveData,
    setPreference,
  };
}
