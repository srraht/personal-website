"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Gentle scroll parallax for hero photos. Wrap the photo (a `fill` next/image):
 *
 * - "cover": inside a hero section that scrolls away (overflow hidden). The photo
 *   drifts down at `speed` × the scroll, so it leaves slower than the page.
 * - "fixed": inside a fixed full-screen backdrop. The photo is `range` (share of the
 *   screen height) taller than the screen and rises by that much over the first `span`
 *   screens of scrolling (easing to a stop), then holds still — so it moves at the
 *   start, where the hero fades into the frosted text, however long the page is.
 *
 * Off for prefers-reduced-motion.
 */
interface Props {
  children: ReactNode;
  mode: "cover" | "fixed";
  /** cover: photo speed relative to the scroll (0 = scrolls with the page). */
  speed?: number;
  /** fixed: total travel, as a share of the screen height. */
  range?: number;
  /** fixed: how many screen heights of scrolling the travel takes. */
  span?: number;
  className?: string;
}

export function Parallax({
  children,
  mode,
  speed = 0.3,
  range = 0.12,
  span = 1.2,
  className,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      let shift: number;
      if (mode === "cover") {
        // Only while the hero is on screen.
        shift = Math.min(y, vh * 1.5) * speed;
      } else {
        const t = Math.min(1, Math.max(0, y / (span * vh)));
        const eased = 1 - (1 - t) * (1 - t); // ease-out: glides to a stop, no jolt
        shift = -eased * range * vh;
      }
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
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
  }, [mode, speed, range, span]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        // fixed: taller than the screen by the travel, so no edge ever shows.
        height: mode === "fixed" ? `calc(100% + ${range * 100}vh)` : "100%",
        willChange: "transform",
      }}
    >
      {children}
    </div>
  );
}
