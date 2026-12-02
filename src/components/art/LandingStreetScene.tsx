"use client";

import React, { useEffect, useRef, useState } from "react";
import { PALETTE } from "@/lib/art/palette";

export interface LandingStreetSceneProps {
  /** Optional class names for the outer container */
  className?: string;
  /** Force static rendering without parallax or idle animation */
  reducedMotion?: boolean;
  /** Accessible screen-reader description */
  label?: string;
  /** Integer pixel scale multiplier for internal canvas resolution (default 3) */
  scale?: number;
}

const SCENE_WIDTH = 240;
const SCENE_HEIGHT = 96;
const DEFAULT_LABEL =
  "Pixel-art kirana street scene at sunset showing the KKGS shop front with awning, stacked grain sacks, balance scales, a cat resting on a wooden crate, a shopkeeper, and a parked bicycle.";

/**
 * Reusable layered pixel-art kirana street scene for the landing hero.
 * Renders onto a single crisp-pixel canvas, supports scroll parallax when
 * motion is enabled, pauses off-screen via IntersectionObserver, and
 * renders statically when reduced motion is active.
 */
export function LandingStreetScene({
  className = "",
  reducedMotion = false,
  label = DEFAULT_LABEL,
  scale: rawScale = 3,
}: LandingStreetSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);

  const scale = Math.max(1, Math.floor(rawScale));
  const isMotionDisabled = reducedMotion || systemReducedMotion;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mq.matches);

    const onChange = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastFrameTime = 0;
    let tick = 0;
    let scrollFactor = 0;

    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x) * scale, Math.round(y) * scale, w * scale, h * scale);
    };

    const drawScene = (parallax: number, frame: number) => {
      ctx.clearRect(0, 0, SCENE_WIDTH * scale, SCENE_HEIGHT * scale);

      // Layer 1: Sunset gradient sky (0.05x parallax)
      const skyShift = Math.round(parallax * 0.05);
      px(0, 0, SCENE_WIDTH, 22, PALETTE.B);
      px(0, 22, SCENE_WIDTH, 18, PALETTE.h);
      px(0, 40, SCENE_WIDTH, 16, PALETTE.y);
      px(0, 56, SCENE_WIDTH, 16, PALETTE.r);

      // Pixel sun & soft clouds
      px(184 + skyShift, 18, 18, 18, PALETTE.W);
      px(186 + skyShift, 20, 14, 14, PALETTE.h);
      px(26 + skyShift, 12, 22, 4, PALETTE.W);
      px(30 + skyShift, 9, 12, 3, PALETTE.W);
      px(110 + skyShift, 16, 26, 4, PALETTE.W);
      px(116 + skyShift, 13, 14, 3, PALETTE.M);

      // Layer 2: Far street rooftops & trees (0.2x parallax)
      const farShift = Math.round(parallax * 0.2);
      px(0 + farShift, 48, 34, 24, PALETTE.M);
      px(4 + farShift, 44, 26, 4, PALETTE.T);
      px(154 + farShift, 44, 42, 28, PALETTE.M);
      px(160 + farShift, 40, 30, 4, PALETTE.T);
      px(204 + farShift, 50, 36, 22, PALETTE.T);
      // Distant tree canopy
      px(140 + farShift, 52, 12, 12, PALETTE.G);
      px(144 + farShift, 64, 4, 8, PALETTE.S);

      // Layer 3: Kirana shop front & awning (0.45x parallax)
      const shopShift = Math.round(parallax * 0.45);
      const sx = 46 + shopShift;
      // Building shell
      px(sx, 20, 102, 52, PALETTE.B);
      px(sx, 20, 102, 3, PALETTE.P);
      px(sx, 20, 3, 52, PALETTE.P);
      px(sx + 99, 20, 3, 52, PALETTE.P);

      // Signboard
      px(sx + 18, 24, 66, 10, PALETTE.P);
      // Pixel "KKGS" letters on signboard
      px(sx + 25, 26, 2, 6, PALETTE.h);
      px(sx + 28, 28, 2, 2, PALETTE.h);
      px(sx + 30, 26, 2, 2, PALETTE.h);
      px(sx + 30, 30, 2, 2, PALETTE.h);
      px(sx + 36, 26, 2, 6, PALETTE.h);
      px(sx + 39, 28, 2, 2, PALETTE.h);
      px(sx + 41, 26, 2, 2, PALETTE.h);
      px(sx + 41, 30, 2, 2, PALETTE.h);
      px(sx + 47, 26, 6, 2, PALETTE.h);
      px(sx + 47, 26, 2, 6, PALETTE.h);
      px(sx + 47, 30, 6, 2, PALETTE.h);
      px(sx + 51, 28, 2, 4, PALETTE.h);
      px(sx + 57, 26, 6, 2, PALETTE.h);
      px(sx + 57, 26, 2, 3, PALETTE.h);
      px(sx + 57, 28, 6, 2, PALETTE.h);
      px(sx + 61, 28, 2, 4, PALETTE.h);
      px(sx + 57, 30, 6, 2, PALETTE.h);

      // Striped awning
      for (let i = 0; i < 12; i++) {
        px(sx + 3 + i * 8, 36, 8, 8, i % 2 === 0 ? PALETTE.r : PALETTE.W);
      }
      px(sx + 2, 35, 98, 2, PALETTE.P);
      px(sx + 2, 44, 98, 2, PALETTE.P);

      // Shop interior & shelves
      px(sx + 6, 46, 90, 26, PALETTE.S);
      px(sx + 10, 50, 36, 2, PALETTE.P);
      px(sx + 12, 47, 6, 3, PALETTE.g);
      px(sx + 20, 47, 6, 3, PALETTE.y);
      px(sx + 28, 47, 6, 3, PALETTE.W);

      // Counter
      px(sx + 6, 60, 44, 12, PALETTE.o);
      px(sx + 6, 59, 44, 2, PALETTE.y);

      // Layer 4: Street props & characters (0.65x parallax)
      const propShift = Math.round(parallax * 0.65);

      // Shopkeeper standing behind counter
      const kx = sx + 64 + Math.round(parallax * 0.15);
      px(kx, 48, 8, 7, PALETTE.T); // Head
      px(kx + 1, 47, 6, 2, PALETTE.P); // Hair
      px(kx - 2, 55, 12, 11, PALETTE.P); // Waistcoat
      px(kx + 2, 55, 4, 11, PALETTE.W); // Shirt
      px(kx, 66, 3, 6, PALETTE.W);
      px(kx + 5, 66, 3, 6, PALETTE.W);

      // Balance scales on counter
      const scx = sx + 22 + Math.round(parallax * 0.1);
      px(scx + 4, 51, 2, 8, PALETTE.P);
      px(scx, 51, 10, 1, PALETTE.P);
      px(scx - 1, 55, 4, 2, PALETTE.y);
      px(scx + 7, 55, 4, 2, PALETTE.y);
      px(scx + 2, 58, 6, 2, PALETTE.P);

      // Stacked grain sacks beside shop
      const gsx = 22 + propShift;
      px(gsx, 60, 14, 12, PALETTE.T);
      px(gsx + 1, 59, 12, 1, PALETTE.P);
      px(gsx + 5, 58, 4, 2, PALETTE.y);
      px(gsx + 12, 62, 12, 10, PALETTE.G);
      px(gsx + 16, 60, 4, 2, PALETTE.y);

      // Wooden crate + sitting cat
      const cx = 154 + propShift;
      px(cx, 62, 16, 10, PALETTE.o);
      px(cx + 1, 63, 14, 8, PALETTE.y);
      px(cx + 2, 66, 12, 2, PALETTE.o);
      // Cat on crate
      px(cx + 4, 54, 7, 8, PALETTE.S);
      px(cx + 4, 51, 2, 3, PALETTE.S); // Left ear
      px(cx + 9, 51, 2, 3, PALETTE.S); // Right ear
      px(cx + 6, 56, 3, 4, PALETTE.W); // Chest
      // Gentle tail wag when animated
      const tailOffset = frame % 2 === 0 ? 0 : -1;
      px(cx + 11, 58 + tailOffset, 3, 2, PALETTE.S);
      px(cx + 13, 56 + tailOffset, 2, 2, PALETTE.S);

      // Parked bicycle
      const bx = 186 + propShift;
      // Wheels
      px(bx, 63, 9, 9, PALETTE.P);
      px(bx + 2, 65, 5, 5, PALETTE.B);
      px(bx + 18, 63, 9, 9, PALETTE.P);
      px(bx + 20, 65, 5, 5, PALETTE.B);
      // Frame & handlebars
      px(bx + 4, 62, 12, 2, PALETTE.S);
      px(bx + 12, 57, 2, 10, PALETTE.S);
      px(bx + 10, 56, 5, 2, PALETTE.P); // Seat
      px(bx + 20, 55, 2, 12, PALETTE.S);
      px(bx + 19, 54, 4, 2, PALETTE.P); // Handlebar
      px(bx + 22, 56, 2, 2, PALETTE.y); // Brass headlamp

      // Layer 5: Foreground street & curb (0.85x parallax)
      px(0, 72, SCENE_WIDTH, 3, PALETTE.T);
      px(0, 75, SCENE_WIDTH, 21, PALETTE.S);
      for (let d = 0; d < 8; d++) {
        px((d * 34 + Math.round(parallax * 0.85)) % SCENE_WIDTH, 82, 10, 2, PALETTE.G);
      }
    };

    const updateParallax = () => {
      if (isMotionDisabled || !containerRef.current) {
        scrollFactor = 0;
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const progress = (viewportH - rect.top) / (viewportH + rect.height);
      scrollFactor = Math.max(-12, Math.min(12, Math.round((progress - 0.5) * 18)));
    };

    if (isMotionDisabled) {
      drawScene(0, 0);
      return;
    }

    const onScroll = () => {
      if (!isVisible) return;
      updateParallax();
      drawScene(scrollFactor, tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateParallax();
    drawScene(scrollFactor, 0);

    const loop = (now: number) => {
      if (!isVisible) return;
      if (now - lastFrameTime >= 450) {
        lastFrameTime = now;
        tick = (tick + 1) % 2;
        drawScene(scrollFactor, tick);
      }
      rafId = requestAnimationFrame(loop);
    };

    if (isVisible) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isVisible, isMotionDisabled, scale]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-lg border border-border bg-paper ${className}`}
      style={{ aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}` }}
    >
      <canvas
        ref={canvasRef}
        width={SCENE_WIDTH * scale}
        height={SCENE_HEIGHT * scale}
        aria-hidden="true"
        className="block h-full w-full"
        style={{ imageRendering: "pixelated" }}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
