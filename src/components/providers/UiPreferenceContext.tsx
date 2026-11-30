"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";

export type MotionSetting = "full" | "reduced" | "off";

interface UiPreferencesContextType {
  // Motion settings
  motionSetting: MotionSetting;
  setMotionSetting: (setting: MotionSetting) => void;
  isReducedMotion: boolean;
  isMotionOff: boolean;
  osReducedMotionDetected: boolean;
  lowEndDetected: boolean;
  dismissMotionNotice: () => void;
  showMotionNotice: boolean;

  // Decorative art settings
  showDecorativeArt: boolean;
  setShowDecorativeArt: (show: boolean) => void;
  toggleDecorativeArt: () => void;
}

const UiPreferencesContext = createContext<UiPreferencesContextType | null>(null);

export function UiPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [motionSetting, setMotionSettingState] = useState<MotionSetting>("full");
  const [osReducedMotionDetected, setOsReducedMotionDetected] = useState(false);
  const [lowEndDetected, setLowEndDetected] = useState(false);
  const [showMotionNotice, setShowMotionNotice] = useState(false);
  const [showDecorativeArt, setShowDecorativeArtState] = useState(true);

  useEffect(() => {
    // 1. Load motion preference from localStorage
    const savedMotion = localStorage.getItem("kkgs_motion_pref") as MotionSetting | null;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    setOsReducedMotionDetected(mediaQuery.matches);

    // Low-end / save-data detection
    const nav = navigator as unknown as {
      connection?: { saveData?: boolean; effectiveType?: string };
      deviceMemory?: number;
    };
    const isSaveData = Boolean(nav.connection?.saveData || nav.connection?.effectiveType === "2g");
    const isLowMemory = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2;
    const isLowEnd = isSaveData || isLowMemory;
    setLowEndDetected(isLowEnd);

    if (savedMotion === "full" || savedMotion === "reduced" || savedMotion === "off") {
      setMotionSettingState(savedMotion);
    } else if (mediaQuery.matches) {
      setMotionSettingState("reduced");
      if (!sessionStorage.getItem("kkgs_motion_notice_dismissed")) {
        setShowMotionNotice(true);
      }
    } else if (isLowEnd) {
      setMotionSettingState("reduced");
      if (!sessionStorage.getItem("kkgs_motion_notice_dismissed")) {
        setShowMotionNotice(true);
      }
    } else {
      setMotionSettingState("full");
    }

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setOsReducedMotionDetected(e.matches);
      if (!localStorage.getItem("kkgs_motion_pref")) {
        setMotionSettingState(e.matches ? "reduced" : "full");
      }
    };

    mediaQuery.addEventListener("change", handleMediaChange);

    // 2. Load decorative art preference from localStorage (default: true)
    const savedArt = localStorage.getItem("kkgs_decorative_art");
    if (savedArt !== null) {
      setShowDecorativeArtState(savedArt === "true");
    }

    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  const setMotionSetting = (setting: MotionSetting) => {
    setMotionSettingState(setting);
    localStorage.setItem("kkgs_motion_pref", setting);
    setShowMotionNotice(false);
  };

  const setShowDecorativeArt = (show: boolean) => {
    setShowDecorativeArtState(show);
    localStorage.setItem("kkgs_decorative_art", String(show));
  };

  const toggleDecorativeArt = () => {
    setShowDecorativeArt(!showDecorativeArt);
  };

  const dismissMotionNotice = () => {
    setShowMotionNotice(false);
    sessionStorage.setItem("kkgs_motion_notice_dismissed", "true");
  };

  const isReducedMotion = motionSetting === "reduced" || motionSetting === "off";
  const isMotionOff = motionSetting === "off";

  const value = useMemo(
    () => ({
      motionSetting,
      setMotionSetting,
      isReducedMotion,
      isMotionOff,
      osReducedMotionDetected,
      lowEndDetected,
      dismissMotionNotice,
      showMotionNotice,
      showDecorativeArt,
      setShowDecorativeArt,
      toggleDecorativeArt,
    }),
    [
      motionSetting,
      isReducedMotion,
      isMotionOff,
      osReducedMotionDetected,
      lowEndDetected,
      showMotionNotice,
      showDecorativeArt,
    ]
  );

  return (
    <UiPreferencesContext.Provider value={value}>
      {children}
    </UiPreferencesContext.Provider>
  );
}

export function useUiPreferences() {
  const context = useContext(UiPreferencesContext);
  if (!context) {
    // Default safe fallback if rendered outside provider
    return {
      motionSetting: "full" as MotionSetting,
      setMotionSetting: () => {},
      isReducedMotion: false,
      isMotionOff: false,
      osReducedMotionDetected: false,
      lowEndDetected: false,
      dismissMotionNotice: () => {},
      showMotionNotice: false,
      showDecorativeArt: true,
      setShowDecorativeArt: () => {},
      toggleDecorativeArt: () => {},
    };
  }
  return context;
}

export function useDecorativeArt() {
  const { showDecorativeArt, setShowDecorativeArt, toggleDecorativeArt } = useUiPreferences();
  return { showDecorativeArt, setShowDecorativeArt, toggleDecorativeArt };
}
