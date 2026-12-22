"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import styles from "./SiteNav.module.css";

interface Props {
  links: { key: string; label: string; href: string }[];
  active?: string;
}

/** Phone nav: hamburger that opens a full-screen menu (native modal: Esc, focus trap built in). */
export function MobileMenu({ links, active }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  // Widening the window past the phone layout hides the menu, so close it too.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 721px)");
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <>
      <button
        type="button"
        className={styles.burger}
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        <span />
        <span />
      </button>
      <dialog ref={ref} className={styles.menu} aria-label="Menu">
        <button
          type="button"
          className={`${styles.burger} ${styles.close}`}
          aria-label="Close menu"
          onClick={close}
        >
          <span />
          <span />
        </button>
        <nav aria-label="Primary" className={styles.menuLinks}>
          {links.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`${styles.menuLink} ${item.key === active ? styles.menuActive : ""}`}
              aria-current={item.key === active ? "page" : undefined}
              onClick={close}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </dialog>
    </>
  );
}
