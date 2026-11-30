"use client";

import React from "react";
import { PixelSprite } from "@/components/art/PixelSprite";
import { SPRITES, type SpriteName } from "@/lib/art/sprites";
import { Button } from "./Button";

export interface EmptyStateProps {
  spriteName: SpriteName | (string & {});
  title: string;
  description: string;
  primaryAction?: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
  className?: string;
}

export function EmptyState({
  spriteName,
  title,
  description,
  primaryAction,
  secondaryAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 bg-white rounded-[16px] border border-dashed border-[var(--line-strong)] max-w-lg mx-auto ${className}`}
    >
      {/* Catalog Pixel Sprite */}
      <div className="p-4 rounded-full bg-[var(--paper)] mb-4 shadow-sm border border-[var(--line)]">
        <PixelSprite name={spriteName as any} scale={3} />
      </div>

      {/* Title in Pixelify Sans */}
      <h3
        className="font-pixel text-lg sm:text-xl font-bold text-[var(--kkgs-pine)] uppercase tracking-wide mb-2"
        style={{ fontFamily: "var(--font-pixel), monospace" }}
      >
        {title}
      </h3>

      {/* Description */}
      <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      {/* Action Buttons */}
      {(primaryAction || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {primaryAction && (
            <Button variant="primary" onClick={primaryAction.onClick}>
              {primaryAction.label}
            </Button>
          )}
          {secondaryAction && (
            <Button variant="secondary" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
