"use client";

import React from "react";

export interface AvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const DETERMINISTIC_PALETTES = [
  { bg: "#E3E9E7", text: "#2C423F" }, // Accent soft + Pine
  { bg: "#E4F1EA", text: "#2F7A5C" }, // Success bg + Green
  { bg: "#F5EBCF", text: "#8A6012" }, // Warning bg + Amber
  { bg: "#EEF1F0", text: "#4C5B61" }, // Muted bg + Slate
  { bg: "#F6E3DF", text: "#A4473A" }, // Danger bg + Brick
];

export function Avatar({ name, src, size = "md", className = "" }: AvatarProps) {
  // Compute deterministic pastel color based on name string
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colorIndex = Math.abs(hash) % DETERMINISTIC_PALETTES.length;
  const palette = DETERMINISTIC_PALETTES[colorIndex];

  // Initials (max 2 characters)
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  let sizeStyles = "w-10 h-10 text-sm";
  if (size === "sm") sizeStyles = "w-8 h-8 text-xs";
  else if (size === "lg") sizeStyles = "w-12 h-12 text-base";
  else if (size === "xl") sizeStyles = "w-16 h-16 text-xl";

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full font-bold select-none overflow-hidden shrink-0 border border-[var(--line)] ${sizeStyles} ${className}`}
      style={{ backgroundColor: palette.bg, color: palette.text }}
      title={name}
      aria-label={name}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLElement).style.display = "none";
          }}
        />
      ) : (
        <span>{initials || "K"}</span>
      )}
    </div>
  );
}
