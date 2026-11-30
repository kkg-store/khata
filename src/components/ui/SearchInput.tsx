"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { Input, InputProps } from "./Input";

export interface SearchInputProps extends InputProps {
  onClear?: () => void;
}

export function SearchInput({ value, onClear, className = "", ...props }: SearchInputProps) {
  const clearButton = Boolean(value && onClear) && (
    <button
      type="button"
      onClick={onClear}
      className="p-1 text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] pointer-events-auto min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
      aria-label="Clear search"
    >
      <X className="h-4 w-4" aria-hidden="true" />
    </button>
  );

  return (
    <Input
      type="search"
      leftIcon={<Search className="h-4 w-4 text-[var(--kkgs-stone)]" aria-hidden="true" />}
      rightIcon={clearButton}
      value={value}
      className={`rounded-full ${className}`}
      {...props}
    />
  );
}
