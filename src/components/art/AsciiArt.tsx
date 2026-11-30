"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import type { AsciiScene } from "@/lib/art/ascii";

export interface AsciiArtProps {
  /** Array of lines or raw multiline string */
  lines?: readonly string[] | string;
  /** Named ASCII scene from catalog */
  scene?: AsciiScene;
  /** Animation mode: "none" (static), "type" (character reveal), "frames" (frame cycle) */
  animate?: "none" | "type" | "frames";
  /** Frames array for "frames" animation mode */
  frames?: readonly (readonly string[] | string)[];
  /** Typing speed (delay ms between characters or ticks) */
  speed?: number;
  /** Text alignment inside the container */
  align?: "left" | "center" | "right";
  /** Screen reader accessible label */
  label?: string;
  /** CSS class names */
  className?: string;
  /** CSS inline styles */
  style?: React.CSSProperties;
  /** Callback fired when typing animation completes */
  onComplete?: () => void;
}

export function AsciiArt({
  lines: propLines,
  scene,
  animate = "none",
  frames: propFrames,
  speed = 30,
  align = "left",
  label: propLabel,
  className = "",
  style = {},
  onComplete,
}: AsciiArtProps) {
  // Resolve source text
  const fullText = useMemo(() => {
    if (scene) {
      return scene.lines.join("\n");
    }
    if (propLines) {
      if (typeof propLines === "string") return propLines;
      return propLines.join("\n");
    }
    return "";
  }, [scene, propLines]);

  const accessibleLabel = propLabel ?? scene?.label;

  // Frame animation strings
  const frameStrings: string[] = useMemo(() => {
    if (propFrames && propFrames.length > 0) {
      return propFrames.map((f) => (typeof f === "string" ? f : f.join("\n")));
    }
    return [];
  }, [propFrames]);

  // Reduced motion preference
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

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

  // Typing animation state
  const [revealedChars, setRevealedChars] = useState(
    animate === "type" && !prefersReducedMotion ? 0 : fullText.length
  );
  const [currentFrame, setCurrentFrame] = useState(0);

  // Handle typing animation with requestAnimationFrame and timing
  useEffect(() => {
    if (animate !== "type" || prefersReducedMotion) {
      setRevealedChars(fullText.length);
      return;
    }

    setRevealedChars(0);
    let lastTime = performance.now();
    let charIndex = 0;
    let animId: number;

    const tick = (now: number) => {
      const elapsed = now - lastTime;
      const interval = Math.max(10, speed);

      if (elapsed >= interval) {
        lastTime = now;
        charIndex += 1;
        setRevealedChars(charIndex);

        if (charIndex >= fullText.length) {
          onComplete?.();
          return;
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [animate, fullText, speed, prefersReducedMotion, onComplete]);

  // Handle frames animation
  useEffect(() => {
    if (
      animate !== "frames" ||
      frameStrings.length <= 1 ||
      prefersReducedMotion
    ) {
      return;
    }

    const intervalMs = Math.max(50, speed);
    const timer = setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % frameStrings.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [animate, frameStrings, speed, prefersReducedMotion]);

  // Determine rendered text
  const displayText = useMemo(() => {
    if (animate === "frames" && frameStrings.length > 0) {
      return frameStrings[currentFrame] || "";
    }
    if (animate === "type" && !prefersReducedMotion) {
      return fullText.slice(0, revealedChars);
    }
    return fullText;
  }, [animate, frameStrings, currentFrame, prefersReducedMotion, fullText, revealedChars]);

  const alignmentClass =
    align === "center"
      ? "text-center"
      : align === "right"
      ? "text-right"
      : "text-left";

  return (
    <div
      className={`inline-block overflow-hidden max-w-full select-none ${className}`}
      style={style}
    >
      <pre
        className={`font-mono leading-[1.1] whitespace-pre select-none ${alignmentClass}`}
        style={{
          fontFamily:
            'var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace)',
          lineHeight: 1.1,
          margin: 0,
          padding: 0,
        }}
        aria-hidden="true"
      >
        {displayText}
      </pre>

      {accessibleLabel && (
        <span className="sr-only">{accessibleLabel}</span>
      )}
    </div>
  );
}

export default AsciiArt;
