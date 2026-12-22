import Link from "next/link";
import { LogoMark } from "@/components/LogoMark";
import { NAV_ITEMS, ROUTES, SITE, type RouteKey } from "@/constants/site";
import { MobileMenu } from "./MobileMenu";
import styles from "./SiteNav.module.css";

export type NavKey = RouteKey | "about";

const LINKS: { key: NavKey; label: string; href: string }[] = [
  NAV_ITEMS.home,
  { key: "about", label: "ABOUT", href: `${ROUTES.home}#about` },
  NAV_ITEMS.projects,
  NAV_ITEMS.blog,
  NAV_ITEMS.gallery,
];

interface Props {
  /** "light" = white type over a photo; "dark" = ink type on paper. */
  tone?: "light" | "dark";
  /** Float over the content below (photo covers) instead of taking up space. */
  overlay?: boolean;
  active?: NavKey;
}

/** Minimal site nav: mark left, plain text links right (a hamburger menu on phones). */
export function SiteNav({ tone = "dark", overlay = false, active }: Props) {
  return (
    <header
      className={[styles.nav, styles[tone], overlay && styles.overlay]
        .filter(Boolean)
        .join(" ")}
    >
      <Link href={ROUTES.home} className={styles.mark} aria-label={SITE.title}>
        <LogoMark size={40} />
      </Link>
      <nav aria-label="Primary" className={styles.links}>
        {LINKS.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className={`${styles.link} ${item.key === active ? styles.active : ""}`}
            aria-current={item.key === active ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <MobileMenu links={LINKS} active={active} />
    </header>
  );
}
