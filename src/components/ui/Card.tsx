"use client";

import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "pixel";
}

export function Card({ variant = "default", className = "", children, ...props }: CardProps) {
  const variantStyles =
    variant === "pixel"
      ? "bg-white border-2 border-[var(--kkgs-pine)] shadow-[3px_3px_0_0_var(--kkgs-pine)] rounded-none"
      : "bg-white border border-[var(--line)] shadow-sm rounded-[16px]";

  return (
    <div className={`p-4 sm:p-6 transition-all ${variantStyles} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex flex-col space-y-1.5 pb-4 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={`font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--kkgs-pine)] ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={`text-xs sm:text-sm text-[var(--kkgs-slate)] ${className}`} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`pt-0 ${className}`} {...props}>{children}</div>;
}

export function CardFooter({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex items-center pt-4 border-t border-[var(--line)] ${className}`} {...props}>
      {children}
    </div>
  );
}
