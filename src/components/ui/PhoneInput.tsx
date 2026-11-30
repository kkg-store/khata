"use client";

import React from "react";
import { Phone } from "lucide-react";
import { Input, InputProps } from "./Input";

export interface PhoneInputProps extends Omit<InputProps, "leftIcon"> {
  countryCode?: string; // Default "+92"
}

export function PhoneInput({ countryCode = "+92", ...props }: PhoneInputProps) {
  const prefix = (
    <span className="flex items-center gap-1 text-xs font-semibold text-[var(--kkgs-slate)] select-none">
      <Phone className="h-3.5 w-3.5 text-[var(--kkgs-stone)]" aria-hidden="true" />
      <span>{countryCode}</span>
    </span>
  );

  return (
    <Input
      type="tel"
      inputMode="tel"
      placeholder="300 1234567"
      leftIcon={prefix}
      {...props}
    />
  );
}
