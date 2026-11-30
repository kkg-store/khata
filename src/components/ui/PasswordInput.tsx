"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, InputProps } from "./Input";

export interface PasswordInputProps extends Omit<InputProps, "type" | "rightIcon"> {
  showToggle?: boolean;
}

export function PasswordInput({ showToggle = true, ...props }: PasswordInputProps) {
  const [show, setShow] = useState(false);

  const toggleButton = showToggle ? (
    <button
      type="button"
      onClick={() => setShow(!show)}
      className="p-1 text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] focus:outline-none pointer-events-auto min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
      aria-label={show ? "Hide password" : "Show password"}
    >
      {show ? (
        <EyeOff className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Eye className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  ) : undefined;

  return (
    <Input
      type={show ? "text" : "password"}
      rightIcon={toggleButton}
      {...props}
    />
  );
}
