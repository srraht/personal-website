import Link from "next/link";
import { LogoMark } from "@/components/LogoMark";
import { NAV_ROWS, ROUTES, SITE, type RouteKey } from "@/constants/site";
import { MobileNav } from "./MobileNav";
import styles from "./Header.module.css";

interface Props {
  active: RouteKey;
  /** wide: HOME·GALLERY·PROJECTS / BLOG (home, blog). compact: HOME·GALLERY / PROJECTS·BLOG */
  layout?: keyof typeof NAV_ROWS;
  /** lg name (home, blog) vs md name (others) */
  size?: "lg" | "md";
  /** Render the site name as an <h1> (home only) instead of a link. */
  asHeading?: boolean;
  sticky?: boolean;
  flexNone?: boolean;
  logoSize?: number;
}

export function Header({
  active,
  layout = "compact",
  size = "md",
  asHeading = false,
  sticky = false,
  flexNone = false,
  logoSize = 38,
}: Props) {
  const nameClass = `${styles.name} ${size === "lg" ? styles.nameLg : styles.nameMd}`;
  return (
    <header
      className={[
        styles.header,
        sticky && styles.sticky,
        flexNone && styles.flexNone,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.brand}>
        <LogoMark size={logoSize} className={styles.logo} />
        {asHeading ? (
          <h1 className={nameClass}>{SITE.name}</h1>
        ) : (
          <Link href={ROUTES.home} className={nameClass}>
            {SITE.name}
          </Link>
        )}
      </div>
      <div className={styles.navWrap}>
        <nav className={styles.nav} aria-label="Primary">
          {NAV_ROWS[layout].map((row, i) => (
            <span key={i} className={styles.row}>
              {row.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`${styles.link} ${item.key === active ? styles.active : ""}`}
                  aria-current={item.key === active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </span>
          ))}
        </nav>
      </div>
      <MobileNav active={active} />
    </header>
  );
}
