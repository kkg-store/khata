"use client";

import React, { forwardRef, useId } from "react";

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  description?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, description, className = "", id, checked, disabled, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <div className={`flex items-center justify-between gap-3 select-none ${className}`}>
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
          </div>
        )}

        <div className="relative inline-flex items-center shrink-0">
          <input
            ref={ref}
            type="checkbox"
            role="switch"
            id={inputId}
            checked={checked}
            disabled={disabled}
            className="peer sr-only"
            {...props}
          />
          <label
            htmlFor={inputId}
            className={`w-11 h-6 rounded-full transition-colors cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--kkgs-slate)] peer-focus-visible:ring-offset-2 flex items-center px-0.5 ${
              checked ? "bg-[var(--kkgs-pine)]" : "bg-[var(--line-strong)]"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <span
              className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                checked ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </label>
        </div>
      </div>
    );
  }
);

Switch.displayName = "Switch";
