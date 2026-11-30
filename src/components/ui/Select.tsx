"use client";

import React, { forwardRef, useId } from "react";
import { ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options?: SelectOption[];
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helperText,
      error,
      options = [],
      children,
      containerClassName = "",
      className = "",
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const hasError = Boolean(error);

    return (
      <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
        {label && (
          <label
            htmlFor={selectId}
            className="text-xs sm:text-sm font-medium text-[var(--kkgs-pine)] select-none"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center w-full">
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            aria-invalid={hasError ? "true" : undefined}
            className={`w-full h-10 min-h-[44px] sm:min-h-[40px] px-3.5 pe-10 bg-white text-[var(--kkgs-pine)] rounded-[10px] border appearance-none transition-colors outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)] focus:ring-offset-1 disabled:opacity-50 disabled:bg-[var(--muted-bg)] ${
              hasError
                ? "border-[var(--danger)] focus:border-[var(--danger)] focus:ring-[var(--danger)]"
                : "border-[var(--line-strong)] hover:border-[var(--kkgs-slate)] focus:border-[var(--kkgs-slate)]"
            } ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
            {children}
          </select>

          <ChevronDown
            className="absolute end-3.5 h-4 w-4 text-[var(--kkgs-slate)] pointer-events-none shrink-0"
            aria-hidden="true"
          />
        </div>

        {hasError ? (
          <p role="alert" className="text-xs text-[var(--danger)] font-medium">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-[var(--kkgs-slate)]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = "Select";
