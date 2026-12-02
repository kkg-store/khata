import type { ReactNode } from "react";

export default function UrduLandingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div dir="rtl" lang="ur" className="min-h-screen font-[var(--font-urdu-ui)]">
      {children}
    </div>
  );
}
