"use client";

import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "success" | "danger" | "warning" | "pixel";
  size?: "sm" | "md";
}

export function Badge({
  variant = "default",
  size = "md",
  className = "",
  children,
  ...props
}: BadgeProps) {
  let variantStyles = "";
  switch (variant) {
    case "default":
      variantStyles = "bg-[var(--kkgs-pine)] text-white";
      break;
    case "secondary":
      variantStyles = "bg-[var(--muted-bg)] text-[var(--kkgs-pine)] border border-[var(--line)]";
      break;
    case "success":
      variantStyles = "bg-[var(--success-bg)] text-[var(--success)]";
      break;
    case "danger":
      variantStyles = "bg-[var(--danger-bg)] text-[var(--danger)]";
      break;
    case "warning":
      variantStyles = "bg-[var(--warning-bg)] text-[var(--warning)]";
      break;
    case "pixel":
      variantStyles =
        "bg-[var(--paper)] text-[var(--kkgs-pine)] border-2 border-[var(--kkgs-pine)] shadow-[2px_2px_0_0_var(--kkgs-pine)] font-pixel text-xs uppercase rounded-none tracking-wider";
      break;
  }

  const sizeStyles =
    size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-xs font-semibold";
  const roundedStyles = variant === "pixel" ? "rounded-none" : "rounded-full";

  return (
    <span
      className={`inline-flex items-center gap-1 select-none font-medium ${roundedStyles} ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
