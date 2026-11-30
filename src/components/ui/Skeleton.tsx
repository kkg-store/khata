"use client";

import React from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-[var(--line)]/60 rounded-[8px] ${className}`}
      aria-hidden="true"
    />
  );
}

export function StatTileSkeleton() {
  return (
    <div className="p-5 bg-white border border-[var(--line)] rounded-[16px] space-y-3">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-3 w-20" />
    </div>
  );
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <div className="flex items-center gap-4 py-3 px-4 border-b border-[var(--line)]">
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} className={`h-4 ${i === 0 ? "w-28" : "w-16 flex-1"}`} />
      ))}
    </div>
  );
}

export function ProfileHeaderSkeleton() {
  return (
    <div className="flex items-center gap-4 p-6 bg-white border border-[var(--line)] rounded-[16px]">
      <Skeleton className="h-14 w-14 rounded-full shrink-0" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="h-10 w-24 rounded-[10px]" />
    </div>
  );
}
