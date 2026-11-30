"use client";

import React, { forwardRef, useId } from "react";
import { Check } from "lucide-react";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  description?: string;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, className = "", id, checked, disabled, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <div className={`flex items-start gap-2.5 select-none ${className}`}>
        <div className="relative flex items-center justify-center shrink-0 mt-0.5">
          <input
            ref={ref}
            type="checkbox"
            id={inputId}
            checked={checked}
            disabled={disabled}
            className="peer sr-only"
            {...props}
          />
          <label
            htmlFor={inputId}
            className={`w-5 h-5 rounded-[6px] border-2 flex items-center justify-center transition-all cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--kkgs-slate)] peer-focus-visible:ring-offset-1 ${
              checked
                ? "bg-[var(--kkgs-pine)] border-[var(--kkgs-pine)] text-white"
                : "bg-white border-[var(--line-strong)] hover:border-[var(--kkgs-slate)]"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {checked && <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />}
          </label>
        </div>

        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={inputId}
                className={`text-sm font-medium text-[var(--kkgs-pine)] cursor-pointer ${
                  disabled ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {label}
              </label>
            )}
            {description && (
              <p className="text-xs text-[var(--kkgs-slate)]">{description}</p>
            )}
            {error && <p className="text-xs text-[var(--danger)] font-medium mt-0.5">{error}</p>}
          </div>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
