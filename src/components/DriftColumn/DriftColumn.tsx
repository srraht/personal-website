"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  /**
   * How far (px) the column has shifted by the time its parent leaves the screen.
   * Negative scrolls faster than the page, positive slower.
   */
  drift: number;
}

/**
 * A column that scrolls at its own pace. Put two side by side in one parent with
 * different drifts: they start level, then slide apart. Progress is measured on the
 * parent, which isn't moved itself. With prefers-reduced-motion it doesn't drift.
 */
export function DriftColumn({ children, className, drift }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const { top, height } = parent.getBoundingClientRect();
      const vh = window.innerHeight;
      // Starts as the parent enters the screen, or at the top of the page if already in view.
      const start = Math.min(vh, top + window.scrollY);
      const t = Math.min(1, Math.max(0, (start - top) / (start + height)));
      el.style.transform = `translate3d(0, ${(drift * t).toFixed(1)}px, 0)`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [drift]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
