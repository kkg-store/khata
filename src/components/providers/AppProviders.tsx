"use client";

import { useEffect, useState } from "react";
import { SessionProvider } from "next-auth/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import Lenis from "lenis";
import { UiPreferencesProvider } from "./UiPreferenceContext";
import { MotionNotice } from "./MotionNotice";
import { RouteLoadingBar } from "@/components/shell/RouteLoadingBar";
import { SessionExpiredModal } from "@/components/shell/SessionExpiredModal";
import { UpdateBanner } from "@/components/shell/UpdateBanner";
import { InstallPromptSheet } from "@/components/shell/InstallPromptSheet";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      })
  );

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check mobile viewport for toaster position
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport, { passive: true });

    // Register service worker if available
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("SW registration failed:", err);
      });
    }

    // Lenis Smooth Scroll (disabled on reduced motion & modal inputs)
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    let lenis: Lenis | null = null;
    let rafId: number;

    try {
      lenis = new Lenis({
        duration: 0.9,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        prevent: (node) => {
          return (
            node instanceof HTMLInputElement ||
            node instanceof HTMLTextAreaElement ||
            node.getAttribute?.("role") === "dialog"
          );
        },
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    } catch {
      // Lenis optional fallback
    }

    return () => {
      window.removeEventListener("resize", checkViewport);
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, []);

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <UiPreferencesProvider>
          {/* Top route loading bar */}
          <RouteLoadingBar />

          {/* System & Global Shell Overlays */}
          <MotionNotice />
          <SessionExpiredModal />
          <UpdateBanner />
          <InstallPromptSheet />

          {/* Children app contents */}
          {children}

          {/*
            Sonner Toaster:
            - Desktop: bottom-right (never obscures navigation or actions)
            - Mobile: top-center (never obscures bottom tab bar or raised Add button)
            - Light theme only with tokens
          */}
          <Toaster
            position={isMobile ? "top-center" : "bottom-right"}
            visibleToasts={3}
            duration={5000}
            toastOptions={{
              style: {
                background: "var(--paper)",
                color: "var(--text-strong)",
                border: "1px solid var(--line)",
                borderRadius: "var(--radius-md)",
                boxShadow: "var(--shadow-md)",
                fontFamily: "var(--font-ui)",
                fontSize: "13px",
              },
            }}
          />
        </UiPreferencesProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}
