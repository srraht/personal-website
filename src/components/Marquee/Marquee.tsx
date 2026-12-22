"use client";

import { useEffect, useRef } from "react";
import type { MarqueeRow } from "@/constants/projects";
import styles from "./Marquee.module.css";

interface Props {
  rows: ReadonlyArray<MarqueeRow>;
  /** How many times to stack the full set of rows. */
  repeats?: number;
  lettersPerRow?: number;
  rotations: ReadonlyArray<number>;
}

/** Stacked rows of one repeated letter each, sliding left/right at different speeds.
 *  Each track holds two copies of `lettersPerRow` letters; the animation offsets by one copy width. */
export function Marquee({ rows, repeats = 1, lettersPerRow = 16, rotations }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const tracks = Array.from(root.querySelectorAll<HTMLElement>("[data-track]")).map((track) => ({
      track,
      dir: parseFloat(track.dataset.dir ?? "-1") || -1,
      speed: parseFloat(track.dataset.speed ?? "24") || 24,
    }));
    let t0: number | null = null;
    let raf = 0;
    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      if (t0 === null) t0 = ts;
      const t = (ts - t0) / 1000;
      for (const r of tracks) {
        // Period = distance from the first letter of copy 1 to the first letter of copy 2.
        const kids = r.track.children;
        const half = kids.length / 2;
        const unit = half
          ? (kids[half] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft
          : 0;
        if (!unit) continue;
        let x = (t * r.speed) % unit;
        x = r.dir < 0 ? -x : x - unit;
        r.track.style.transform = `translate3d(${x}px,0,0)`;
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={rootRef}>
      {Array.from({ length: repeats }, (_, b) => (
        <div key={b} className={styles.block} aria-hidden>
          {rows.map((row, ri) => (
            <div key={ri} className={styles.row}>
              <div className={styles.track} data-track data-dir={row.dir} data-speed={row.speed}>
                {/* Two identical copies: the loop translates by exactly one copy width, so the wrap is seamless. */}
                {Array.from({ length: lettersPerRow * 2 }, (_, li) => (
                  <span
                    key={li}
                    className={styles.letter}
                    style={{ transform: `rotate(${rotations[(ri + li) % rotations.length]}deg)` }}
                  >
                    {row.letter}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
