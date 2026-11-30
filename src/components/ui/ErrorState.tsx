"use client";

import React from "react";
import { AsciiArt } from "@/components/art/AsciiArt";
import { ASCII_SCENES } from "@/lib/art/ascii";
import { Button } from "./Button";
import { RefreshCcw, LifeBuoy } from "lucide-react";

export interface ErrorStateProps {
  artName?: keyof typeof ASCII_SCENES | (string & {});
  title?: string;
  description?: string;
  onRetry?: () => void;
  supportHref?: string;
  className?: string;
}

export function ErrorState({
  artName = "scene_500",
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this section. Please try again or contact support if the issue persists.",
  onRetry,
  supportHref = "mailto:support@kkgs.store",
  className = "",
}: ErrorStateProps) {
  const sceneData = ASCII_SCENES[artName as keyof typeof ASCII_SCENES];

  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 bg-white rounded-[16px] border border-[var(--line)] max-w-md mx-auto ${className}`}
    >
      {/* ASCII Art scene */}
      <div className="mb-5 overflow-hidden p-3 bg-[var(--paper)] rounded-[10px] border border-[var(--line)]">
        {Array.isArray(sceneData) ? (
          <AsciiArt lines={sceneData} animate="none" />
        ) : sceneData && "lines" in sceneData ? (
          <AsciiArt scene={sceneData} animate="none" />
        ) : (
          <AsciiArt scene={ASCII_SCENES.scene_500} animate="none" />
        )}
      </div>

      <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--kkgs-pine)] mb-2">
        {title}
      </h3>

      <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] leading-relaxed mb-6">
        {description}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <Button
            variant="primary"
            onClick={onRetry}
            leftIcon={<RefreshCcw className="h-4 w-4" />}
          >
            Try again
          </Button>
        )}

        {supportHref && (
          <a
            href={supportHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] border border-[var(--line)] rounded-[10px] hover:bg-[var(--muted-bg)] min-h-[44px] sm:min-h-[40px]"
          >
            <LifeBuoy className="h-4 w-4" />
            <span>Contact support</span>
          </a>
        )}
      </div>
    </div>
  );
}
