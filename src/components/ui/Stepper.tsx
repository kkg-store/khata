"use client";

import React from "react";
import { Check } from "lucide-react";

export interface StepItem {
  title: string;
  description?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStep: number; // 0-indexed
  className?: string;
}

export function Stepper({ steps, currentStep, className = "" }: StepperProps) {
  return (
    <div className={`flex items-center w-full select-none ${className}`}>
      {steps.map((step, idx) => {
        const isCompleted = idx < currentStep;
        const isCurrent = idx === currentStep;

        return (
          <React.Fragment key={idx}>
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors border-2 ${
                  isCompleted
                    ? "bg-[var(--kkgs-pine)] border-[var(--kkgs-pine)] text-white"
                    : isCurrent
                    ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] bg-[var(--accent-soft)]"
                    : "border-[var(--line-strong)] text-[var(--kkgs-stone)] bg-white"
                }`}
                aria-current={isCurrent ? "step" : undefined}
              >
                {isCompleted ? <Check className="h-4 w-4 stroke-[3]" /> : idx + 1}
              </div>
              <span
                className={`text-[11px] font-medium mt-1 text-center whitespace-nowrap ${
                  isCurrent ? "text-[var(--kkgs-pine)] font-bold" : "text-[var(--kkgs-slate)]"
                }`}
              >
                {step.title}
              </span>
            </div>

            {idx < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 -mt-4 transition-colors ${
                  idx < currentStep ? "bg-[var(--kkgs-pine)]" : "bg-[var(--line)]"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
