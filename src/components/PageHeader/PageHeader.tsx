import type { ReactNode } from "react";
import { GlassName, type GlassWave } from "@/components/GlassName/GlassName";
import styles from "./PageHeader.module.css";

interface Props {
  /** Optional small mono label above the title. */
  label?: string;
  title: string;
  /** Optional short intro, sits bottom-right of the title. */
  intro?: ReactNode;
  /** Draw the title in liquid glass (white, like the home name) with these settings. */
  glass?: Partial<GlassWave>;
}

/** Large display title in the home page's type style (tight Helvetica, mono label). */
export function PageHeader({ label, title, intro, glass }: Props) {
  return (
    <section className={styles.head}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.row}>
        {glass ? (
          <GlassName
            text={title}
            className={`${styles.title} ${styles.glassTitle}`}
            wave={glass}
            inFlow
          />
        ) : (
          <h1 className={styles.title}>{title}</h1>
        )}
        {intro && <p className={styles.intro}>{intro}</p>}
      </div>
    </section>
  );
}
