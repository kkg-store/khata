"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteLoadingBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // When pathname or search params change, complete the bar
    setProgress(100);
    const finishTimeout = setTimeout(() => {
      setLoading(false);
      setProgress(0);
    }, 250);

    return () => clearTimeout(finishTimeout);
  }, [pathname, searchParams]);

  useEffect(() => {
    // Listen to link clicks across the document
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest("a");
      if (!target || !target.href) return;

      const url = new URL(target.href, window.location.origin);
      const isInternal = url.origin === window.location.origin;
      const isAnchor = url.pathname === window.location.pathname && url.hash;
      const isModifier = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

      if (isInternal && !isAnchor && !isModifier && target.target !== "_blank") {
        setLoading(true);
        setProgress(30);

        const timer1 = setTimeout(() => setProgress(65), 150);
        const timer2 = setTimeout(() => setProgress(85), 450);

        return () => {
          clearTimeout(timer1);
          clearTimeout(timer2);
        };
      }
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  if (!loading && progress === 0) return null;

  return (
    <div
      className="fixed top-0 start-0 end-0 z-[9999] h-[3px] bg-transparent pointer-events-none select-none"
      role="progressbar"
      aria-label="Page loading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      <div
        className="h-full bg-[var(--kkgs-pine)] transition-all duration-200 ease-out shadow-[0_0_8px_var(--kkgs-pine)]"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  );
}
