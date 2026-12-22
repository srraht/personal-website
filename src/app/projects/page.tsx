import type { Metadata } from "next";
import Link from "next/link";
import { BodyTheme } from "@/components/BodyTheme";
import { DriftColumn } from "@/components/DriftColumn/DriftColumn";
import { GlassName } from "@/components/GlassName/GlassName";
import { ImageSlot } from "@/components/ImageSlot/ImageSlot";
import { PhotoBackdrop } from "@/components/PhotoBackdrop/PhotoBackdrop";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { PROJECTS } from "@/constants/projects";
import { NAV_ITEMS, ROUTES } from "@/constants/site";
import styles from "./page.module.css";

export const metadata: Metadata = { title: NAV_ITEMS.projects.label };

export default function ProjectsPage() {
  const { page, cards, placeholder, footer } = PROJECTS;
  return (
    <main className={styles.page} data-theme="dark">
      <BodyTheme theme="dark" />
      <PhotoBackdrop {...page.background} />
      <SiteNav tone="light" active="projects" />

      <section className={styles.hero}>
        <h1 className={styles.srOnly}>{page.title}</h1>
        <GlassName
          text={page.marquee}
          className={styles.marqueeText}
          wave={page.glass}
          marquee={{ loopSeconds: page.marqueeLoop }}
        />
      </section>

      <section className={styles.grid}>
        {page.columns.map((drift, col) => (
          <DriftColumn key={col} className={styles.column} {...drift}>
            {cards.map((c, i) => {
              // Deal the cards out left, right, left, …
              if (i % page.columns.length !== col) return null;
              const [name, kind] = c.title.split(" — ");
              return (
                <figure key={c.id} className={styles.card} style={{ order: i }}>
                  <div className={styles.frame}>
                    <ImageSlot
                      src={c.src}
                      alt={c.alt ?? c.title}
                      placeholder={placeholder}
                      className={styles.media}
                    />
                  </div>
                  <figcaption className={styles.caption}>
                    <span className={styles.idx}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={styles.name}>{name}</span>
                    {kind && <span className={styles.kind}>{kind}</span>}
                  </figcaption>
                  {c.slug && (
                    <Link
                      href={`${ROUTES.projects}/${c.slug}`}
                      className={styles.cardLink}
                      aria-label={name}
                    />
                  )}
                </figure>
              );
            })}
          </DriftColumn>
        ))}
      </section>

      <p className={styles.note}>{footer.note}</p>
      <SiteFooter />
    </main>
  );
}
