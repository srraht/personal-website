import type { Metadata } from "next";
import { BodyTheme } from "@/components/BodyTheme";
import { Header } from "@/components/Header/Header";
import { ImageSlot } from "@/components/ImageSlot/ImageSlot";
import { Marquee } from "@/components/Marquee/Marquee";
import { PROJECTS } from "@/constants/projects";
import { NAV_ITEMS } from "@/constants/site";
import styles from "./page.module.css";

export const metadata: Metadata = { title: NAV_ITEMS.projects.label };

export default function ProjectsPage() {
  return (
    <div className={styles.page} data-theme="dark">
      <BodyTheme theme="dark" />
      <Header active="projects" sticky />

      <div className={styles.wall}>
        <Marquee
          rows={PROJECTS.rows}
          repeats={PROJECTS.wordRepeats}
          lettersPerRow={PROJECTS.lettersPerRow}
          rotations={PROJECTS.rotations}
        />
        {PROJECTS.cards.map((c) => (
          <figure
            key={c.id}
            className={styles.card}
            style={{
              top: c.top,
              [c.side]: c.offset,
              width: c.width,
              transform: `rotate(${c.rotate}deg)`,
              boxShadow: c.shadow,
            }}
          >
            <div className={styles.frame} style={{ aspectRatio: c.aspect }}>
              <ImageSlot src={c.src} alt={c.alt ?? c.title} placeholder={PROJECTS.placeholder} />
            </div>
            <figcaption className={styles.caption}>
              <span>{c.title}</span>
              <span>{c.ref}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <section className={styles.foot}>
        <span>{PROJECTS.footer.note}</span>
        <a href={PROJECTS.footer.emailHref} className={styles.email}>{PROJECTS.footer.email}</a>
      </section>
    </div>
  );
}
