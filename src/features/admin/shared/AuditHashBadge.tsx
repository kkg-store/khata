"use client";

import React, { useState } from "react";
import { ShieldCheck, Copy, Check } from "lucide-react";

export interface AuditHashBadgeProps {
  hash?: string | null;
  prevHash?: string | null;
  className?: string;
}

export function AuditHashBadge({
  hash,
  prevHash,
  className = "",
}: AuditHashBadgeProps) {
  const [copied, setCopied] = useState(false);

  if (!hash || hash === "PENDING_SEAL") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--text-muted)] bg-[var(--muted-bg)] px-2 py-0.5 rounded border border-[var(--line)]">
        Pending Seal
      </span>
    );
  }

  const shortHash = `${hash.slice(0, 6)}...${hash.slice(-4)}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        title={`SHA-256 Merkle Chain Hash: ${hash}\nPrevious: ${prevHash || "Genesis"}`}
        className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-[var(--kkgs-pine)] bg-[var(--kkgs-pine)]/10 px-2 py-0.5 rounded border border-[var(--kkgs-pine)]/20 cursor-help"
      >
        <ShieldCheck className="h-3 w-3 text-[var(--kkgs-pine)]" />
        <span>{shortHash}</span>
      </span>
      <button
        type="button"
        onClick={copyToClipboard}
        className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-strong)] hover:bg-[var(--muted-bg)] transition"
        title="Copy full cryptographic SHA-256 hash"
        aria-label="Copy hash"
      >
        {copied ? (
          <Check className="h-3 w-3 text-[var(--success)]" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </button>
    </div>
  );
}
