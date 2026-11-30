"use client";

import React, { forwardRef, useId } from "react";
import { AlertCircle } from "lucide-react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      leftIcon,
      rightIcon,
      containerClassName = "",
      className = "",
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const hasError = Boolean(error);

    return (
      <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs sm:text-sm font-medium text-[var(--kkgs-pine)] select-none"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center w-full">
          {leftIcon && (
            <div className="absolute start-3 flex items-center pointer-events-none text-[var(--kkgs-slate)] shrink-0">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={hasError ? "true" : undefined}
            aria-describedby={
              hasError ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            className={`w-full h-10 min-h-[44px] sm:min-h-[40px] px-3.5 bg-white text-[var(--kkgs-pine)] rounded-[10px] border transition-colors outline-none placeholder:text-[var(--kkgs-stone)] focus:ring-2 focus:ring-[var(--kkgs-slate)] focus:ring-offset-1 disabled:opacity-50 disabled:bg-[var(--muted-bg)] ${
              leftIcon ? "ps-10" : ""
            } ${rightIcon || hasError ? "pe-10" : ""} ${
              hasError
                ? "border-[var(--danger)] focus:border-[var(--danger)] focus:ring-[var(--danger)]"
                : "border-[var(--line-strong)] hover:border-[var(--kkgs-slate)] focus:border-[var(--kkgs-slate)]"
            } ${className}`}
            {...props}
          />

          {(rightIcon || hasError) && (
            <div className="absolute end-3 flex items-center pointer-events-none shrink-0">
              {hasError ? (
                <AlertCircle className="h-4 w-4 text-[var(--danger)]" aria-hidden="true" />
              ) : (
                rightIcon
              )}
            </div>
          )}
        </div>

        {hasError ? (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="text-xs text-[var(--danger)] flex items-center gap-1 font-medium"
          >
            {error}
          </p>
        ) : helperText ? (
          <p id={`${inputId}-helper`} className="text-xs text-[var(--kkgs-slate)]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
