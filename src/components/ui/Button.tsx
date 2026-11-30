"use client";

import React, { forwardRef } from "react";
import { Loader2, Check } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "destructive" | "link" | "pixel";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
  isSuccess?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      isSuccess = false,
      leftIcon,
      rightIcon,
      children,
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    // Base styles
    // 44px min touch target on mobile viewports per WCAG 2.2 AA
    let baseStyles =
      "inline-flex items-center justify-center font-medium transition-all select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--kkgs-slate)] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100";

    // Variant styles
    let variantStyles = "";
    switch (variant) {
      case "primary":
        variantStyles =
          "bg-[var(--kkgs-pine)] text-white hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)] rounded-[10px] shadow-sm";
        break;
      case "secondary":
        variantStyles =
          "bg-[var(--paper)] text-[var(--kkgs-pine)] border border-[var(--line)] hover:bg-[var(--muted-bg)] active:bg-[var(--accent-soft)] rounded-[10px]";
        break;
      case "ghost":
        variantStyles =
          "bg-transparent text-[var(--kkgs-pine)] hover:bg-[var(--accent-soft)] rounded-[10px]";
        break;
      case "destructive":
        variantStyles =
          "bg-[var(--danger)] text-white hover:bg-[#8D3A2F] active:bg-[#783026] rounded-[10px] shadow-sm";
        break;
      case "link":
        variantStyles =
          "bg-transparent text-[var(--kkgs-pine)] underline underline-offset-4 hover:text-[var(--primary-hover)] p-0 h-auto rounded-none focus-visible:ring-0";
        break;
      case "pixel":
        // Hard square corners, 3px pixel shadow, Pixelify Sans font
        variantStyles =
          "bg-[var(--kkgs-pine)] text-white rounded-none border-2 border-[var(--kkgs-pine)] shadow-[3px_3px_0_0_var(--kkgs-pine)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_var(--kkgs-pine)] font-pixel text-sm uppercase tracking-wider";
        break;
    }

    // Size styles
    let sizeStyles = "";
    switch (size) {
      case "sm":
        sizeStyles = "h-9 px-3 text-xs gap-1.5 min-h-[44px] sm:min-h-[36px]";
        break;
      case "md":
        sizeStyles = "h-10 px-4 text-sm gap-2 min-h-[44px] sm:min-h-[40px]";
        break;
      case "lg":
        sizeStyles = "h-12 px-6 text-base gap-2.5 min-h-[48px]";
        break;
      case "icon":
        sizeStyles = "h-10 w-10 p-0 min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px]";
        break;
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : isSuccess ? (
          <Check className="h-4 w-4 text-[var(--success)] shrink-0" aria-hidden="true" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}

        {children && <span>{children}</span>}

        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";
