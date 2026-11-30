"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { PALETTE, gridToMergedRuns, type PaletteColorMap } from "@/lib/art/palette";
import {
  SPRITES,
  type SpriteName,
  type SpriteData,
  type AnimatedSpriteData,
  type AnySprite,
  isAnimatedSprite,
} from "@/lib/art/sprites";

export interface PixelSpriteProps {
  /** Sprite object (static or animated) */
  sprite?: AnySprite;
  /** Sprite name from SPRITES catalog */
  name?: SpriteName;
  /** Direct grid lines if authoring inline */
  grid?: readonly string[];
  /** Direct animation frames if authoring inline */
  frames?: readonly (readonly string[])[];
  /** Sprite width in pixels (inferred if sprite provided) */
  width?: number;
  /** Sprite height in pixels (inferred if sprite provided) */
  height?: number;
  /**
   * Integer scale factor (1x, 2x, 3x, 4x, etc.).
   * Snaps to nearest integer >= 1 to prevent subpixel blurring.
   * Default: 1.
   */
  scale?: number;
  /** Frames per second for animated sprites. Default: 8 (or from sprite). */
  fps?: number;
  /**
   * Accessible label for screen readers.
   * If provided, marks the element as role="img" with sr-only text.
   * If omitted, marks as aria-hidden="true" (decorative).
   */
  label?: string;
  /** Override palette color map */
  palette?: PaletteColorMap;
  /** Rendering technique: SVG, HTML5 Canvas, or auto (Canvas for large scenes) */
  renderer?: "svg" | "canvas" | "auto";
  /** Optional class names */
  className?: string;
  /** Optional inline styles */
  style?: React.CSSProperties;
}

export function PixelSprite({
  sprite: propSprite,
  name,
  grid: propGrid,
  frames: propFrames,
  width: propWidth,
  height: propHeight,
  scale: rawScale = 1,
  fps: propFps,
  label,
  palette: propPalette,
  renderer: propRenderer = "auto",
  className = "",
  style = {},
}: PixelSpriteProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Integer scaling snap (MASTER 6.2)
  const integerScale = Math.max(1, Math.floor(rawScale));

  // Resolve sprite source
  const resolvedSprite: AnySprite | undefined = useMemo(() => {
    if (propSprite) return propSprite;
    if (name && name in SPRITES) return SPRITES[name];
    return undefined;
  }, [propSprite, name]);

  const isAnimated = Boolean(
    propFrames || (resolvedSprite && isAnimatedSprite(resolvedSprite))
  );

  const frames: readonly (readonly string[])[] = useMemo(() => {
    if (propFrames && propFrames.length > 0) return propFrames;
    if (resolvedSprite && isAnimatedSprite(resolvedSprite)) {
      return resolvedSprite.frames;
    }
    if (propGrid && propGrid.length > 0) return [propGrid];
    if (resolvedSprite && !isAnimatedSprite(resolvedSprite)) {
      return [resolvedSprite.grid];
    }
    return [["."]];
  }, [propFrames, resolvedSprite, propGrid]);

  const spriteWidth =
    propWidth ??
    resolvedSprite?.width ??
    frames[0]?.[0]?.length ??
    16;

  const spriteHeight =
    propHeight ??
    resolvedSprite?.height ??
    frames[0]?.length ??
    16;

  const activePalette: PaletteColorMap = useMemo(() => {
    return {
      ...PALETTE,
      ...(resolvedSprite?.customPalette || {}),
      ...(propPalette || {}),
    };
  }, [resolvedSprite, propPalette]);

  const targetFps =
    propFps ??
    (resolvedSprite && isAnimatedSprite(resolvedSprite)
      ? resolvedSprite.fps
      : undefined) ??
    8;

  // Decide renderer: canvas for larger sprites (>= 32px or explicit)
  const effectiveRenderer = useMemo(() => {
    if (propRenderer === "canvas") return "canvas";
    if (propRenderer === "svg") return "svg";
    return spriteWidth >= 32 || spriteHeight >= 32 ? "canvas" : "svg";
  }, [propRenderer, spriteWidth, spriteHeight]);

  // Frame index state
  const [frameIndex, setFrameIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Motion preference detection
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);

    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // IntersectionObserver to pause animation when offscreen
  useEffect(() => {
    if (!isAnimated || typeof window === "undefined" || !containerRef.current) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [isAnimated]);

  // Animation cycle with step timing
  useEffect(() => {
    if (
      !isAnimated ||
      frames.length <= 1 ||
      !isVisible ||
      prefersReducedMotion
    ) {
      if (prefersReducedMotion && frameIndex !== 0) {
        setFrameIndex(0);
      }
      return;
    }

    const intervalMs = Math.max(20, Math.floor(1000 / targetFps));
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frames.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isAnimated, frames.length, isVisible, prefersReducedMotion, targetFps, frameIndex]);

  // Current active grid
  const currentGrid = frames[frameIndex] || frames[0] || ["."];

  // SVG merged runs (RLE)
  const mergedRuns = useMemo(() => {
    if (effectiveRenderer === "canvas") return [];
    return gridToMergedRuns(currentGrid, activePalette);
  }, [currentGrid, activePalette, effectiveRenderer]);

  // Canvas renderer effect
  useEffect(() => {
    if (effectiveRenderer !== "canvas" || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = spriteWidth * integerScale;
    canvas.height = spriteHeight * integerScale;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < currentGrid.length; y++) {
      const row = currentGrid[y];
      for (let x = 0; x < row.length; x++) {
        const token = row[x];
        if (token === ".") continue;
        const color = activePalette[token] || PALETTE[token as keyof typeof PALETTE];
        if (color && color !== "transparent") {
          ctx.fillStyle = color;
          ctx.fillRect(
            x * integerScale,
            y * integerScale,
            integerScale,
            integerScale
          );
        }
      }
    }
  }, [
    effectiveRenderer,
    currentGrid,
    spriteWidth,
    spriteHeight,
    integerScale,
    activePalette,
  ]);

  const scaledWidth = spriteWidth * integerScale;
  const scaledHeight = spriteHeight * integerScale;

  const isDecorative = !label;

  return (
    <div
      ref={containerRef}
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: scaledWidth,
        height: scaledHeight,
        imageRendering: "pixelated",
        ...style,
      }}
      role={isDecorative ? undefined : "img"}
      aria-label={label}
      aria-hidden={isDecorative ? "true" : undefined}
    >
      {effectiveRenderer === "canvas" ? (
        <canvas
          ref={canvasRef}
          width={scaledWidth}
          height={scaledHeight}
          style={{
            width: scaledWidth,
            height: scaledHeight,
            imageRendering: "pixelated",
          }}
          aria-hidden="true"
        />
      ) : (
        <svg
          width={scaledWidth}
          height={scaledHeight}
          viewBox={`0 0 ${spriteWidth} ${spriteHeight}`}
          shapeRendering="crispEdges"
          aria-hidden="true"
          style={{
            width: scaledWidth,
            height: scaledHeight,
            imageRendering: "pixelated",
          }}
        >
          {mergedRuns.map((rect, idx) => (
            <rect
              key={idx}
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={rect.height}
              fill={rect.fill}
            />
          ))}
        </svg>
      )}

      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}

export default PixelSprite;
