"use client";

import { useEffect, useState } from "react";
import { PixelSprite } from "@/components/art";

interface CoinDrop {
  id: number;
  leftPct: number;
  delayMs: number;
}

/**
 * Desktop-only Easter egg (MASTER 18.4):
 * Typing "khata" triggers a brief pixel coin shower.
 * Disabled on mobile viewports and when prefers-reduced-motion is active.
 */
export function CoinShowerEasterEgg({ label }: { label: string }) {
  const [coins, setCoins] = useState<CoinDrop[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isDesktop || reduced) return;

    let buffer = "";
    let clearTimer: ReturnType<typeof setTimeout> | undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key.length !== 1) return;
      buffer = (buffer + e.key.toLowerCase()).slice(-5);
      if (buffer === "khata") {
        buffer = "";
        const next: CoinDrop[] = Array.from({ length: 12 }, (_, idx) => ({
          id: Date.now() + idx,
          leftPct: 8 + ((idx * 7.5) % 84),
          delayMs: (idx % 4) * 90,
        }));
        setCoins(next);
        if (clearTimer) clearTimeout(clearTimer);
        clearTimer = setTimeout(() => setCoins([]), 2200);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, []);

  if (coins.length === 0) return null;

  return (
    <div
      aria-label={label}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {coins.map((coin) => (
        <div
          key={coin.id}
          style={{
            left: `${coin.leftPct}%`,
            animationDelay: `${coin.delayMs}ms`,
          }}
          className="absolute -top-8 animate-[bounce_1.4s_ease-in_forwards]"
        >
          <PixelSprite name="coin_spin" scale={3} fps={10} />
        </div>
      ))}
    </div>
  );
}
