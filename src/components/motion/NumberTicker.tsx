"use client";

import { useEffect, useRef } from "react";
import { useMotionValue, useSpring, useTransform } from "motion/react";

interface NumberTickerProps {
  value: number;
  direction?: "up" | "down";
  className?: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

export function NumberTicker({
  value,
  direction = "up",
  className = "",
  decimals = 0,
  prefix = "",
  suffix = "",
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionVal = useMotionValue(direction === "down" ? value : 0);
  const springVal = useSpring(motionVal, {
    damping: 30,
    stiffness: 140,
  });

  const formatted = useTransform(springVal, (latest) => {
    const num = latest.toLocaleString("en-PK", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${prefix}${num}${suffix}`;
  });

  useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  useEffect(() => {
    const unsubscribe = formatted.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = latest;
      }
    });
    return () => unsubscribe();
  }, [formatted]);

  return (
    <span
      ref={ref}
      className={`font-mono tabular-nums tracking-tight ${className}`}
    >
      {prefix}
      {value.toLocaleString("en-PK", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}
