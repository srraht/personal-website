import Link from "next/link";
import { ROUTES, SITE } from "@/constants/site";
import styles from "./SiteFooter.module.css";

/** Thin mono strip, same voice as the home cover caption. */
export function SiteFooter({ back }: { back?: { href: string; label: string } }) {
  const link = back ?? { href: ROUTES.home, label: "HOME" };
  return (
    <footer className={styles.footer}>
      <span>
        {SITE.copyright} {SITE.name}
      </span>
      <Link href={link.href} className={styles.link}>
        {link.label}
      </Link>
    </footer>
  );
}
