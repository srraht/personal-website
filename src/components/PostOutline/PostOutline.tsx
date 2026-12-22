"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Heading } from "@/lib/markdown";
import styles from "./PostOutline.module.css";

interface Props {
  headings: Heading[];
  label: string;
  /** Extra class for grid placement by the parent. */
  className?: string;
  /** Just the main section names: no title, numbers, sub-sections or rules. */
  minimal?: boolean;
}

/**
 * Sticky outline of the post's ##/### headings. Highlights the section
 * currently in view (scroll-spy) and scrolls to a section on click.
 */
export function PostOutline({ headings: all, label, className, minimal = false }: Props) {
  const headings = useMemo(
    () => (minimal ? all.filter((h) => h.level === 2) : all),
    [all, minimal],
  );
  const [active, setActive] = useState<string | null>(headings[0]?.id ?? null);
  /** After a click, ignore scroll-spy until the smooth scroll settles. */
  const lockUntil = useRef(0);

  useEffect(() => {
    if (headings.length === 0) return;
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    // Active = last heading whose top has passed the trigger line (~30% down the viewport).
    const update = () => {
      if (performance.now() < lockUntil.current) return;
      const line = window.innerHeight * 0.3;
      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
        else break;
      }
      // At the very bottom, force the last heading (short final sections may never cross the line).
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = els[els.length - 1].id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);

  if (headings.length === 0) return null;

  // Section numbers count h2s only.
  const numbers = headings.reduce<number[]>((acc, h, i) => {
    acc.push(h.level === 2 ? (acc[i - 1] ?? 0) + 1 : (acc[i - 1] ?? 0));
    return acc;
  }, []);

  return (
    <nav className={`${styles.rail} ${minimal ? styles.minimal : ""} ${className ?? ""}`} aria-label={label}>
      {!minimal && <div className={styles.label}>{label}</div>}
      {headings.map((h, i) => {
        const n = numbers[i];
        const isActive = h.id === active;
        return (
          <a
            key={h.id}
            href={`#${h.id}`}
            className={[styles.tab, h.level === 3 && styles.sub, isActive && styles.active]
              .filter(Boolean)
              .join(" ")}
            aria-current={isActive ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              setActive(h.id);
              lockUntil.current = performance.now() + 900;
              document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
              history.replaceState(null, "", `#${h.id}`);
            }}
          >
            {!minimal && h.level === 2 && <span className={styles.num}>{String(n).padStart(2, "0")}</span>}
            <span>{h.text}</span>
          </a>
        );
      })}
    </nav>
  );
}
