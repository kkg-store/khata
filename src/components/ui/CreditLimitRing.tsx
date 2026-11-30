"use client";

import React from "react";

export interface CreditLimitRingProps {
  usedPaisa: number;
  limitPaisa: number;
  size?: number; // Diameter in px (default 56)
  strokeWidth?: number; // Default 5
  className?: string;
}

export function CreditLimitRing({
  usedPaisa,
  limitPaisa,
  size = 56,
  strokeWidth = 5,
  className = "",
}: CreditLimitRingProps) {
  const ratio = limitPaisa > 0 ? usedPaisa / limitPaisa : 0;
  const percentage = Math.min(Math.round(ratio * 100), 999);

  // Shifts from Sage (0-80%) to Brass (80-99%) to Brick (100%+)
  let color = "var(--kkgs-sage)"; // 0 - 80%
  let label = "Safe";
  if (percentage >= 100) {
    color = "var(--danger)"; // Brick
    label = "Limit Reached";
  } else if (percentage >= 80) {
    color = "var(--brass)"; // Brass
    label = "Near Limit";
  }

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(ratio, 1)) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      title={`Credit limit: ${percentage}% used (${label})`}
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--line)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress stroke */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-700 ease-out"
        />
      </svg>

      {/* Percentage Center Text */}
      <span className="absolute font-mono font-bold text-[11px] tabular-nums text-[var(--kkgs-pine)]">
        {percentage}%
      </span>
    </div>
  );
}
