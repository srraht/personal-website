"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NAV_ITEMS, type RouteKey } from "@/constants/site";
import styles from "./Header.module.css";

/** Hamburger + dropdown panel, shown only below the mobile breakpoint (see Header.module.css). */
export function MobileNav({ active }: { active: RouteKey }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () =>
      window.matchMedia("(min-width: 721px)").matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <div className={styles.burgerWrap}>
        <button
          type="button"
          className={`${styles.burger} ${open ? styles.burgerOpen : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
      <nav
        id="mobile-nav"
        className={styles.mobileNav}
        aria-label="Primary"
        hidden={!open}
      >
        {Object.values(NAV_ITEMS).map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className={`${styles.mobileLink} ${item.key === active ? styles.active : ""}`}
            aria-current={item.key === active ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
