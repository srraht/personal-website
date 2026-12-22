import { BodyTheme } from "@/components/BodyTheme";
import { FadeImage } from "@/components/FadeImage/FadeImage";
import { GlassName } from "@/components/GlassName/GlassName";
import { Parallax } from "@/components/Parallax/Parallax";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { HOME } from "@/constants/home";
import { SITE, SOCIALS } from "@/constants/site";
import styles from "./page.module.css";

/**
 * The portrait is a landscape photo cover-cropped into a tall frame, then CSS-zoomed,
 * so it's drawn much wider than its frame. Tell next/image the real drawn width or it
 * serves a too-small file and the zoom upscales it (blurry).
 * Frame ≈ 25vw desktop (4:5) / 100vw mobile (1:1); landscape 4:3 photo → ×1.67 / ×1.33.
 */
function portraitSizes(zoom: number) {
  return `(max-width: 720px) ${Math.ceil(134 * zoom)}vw, ${Math.ceil(42 * zoom)}vw`;
}

export default function HomePage() {
  const { cover, caption, about, glass, glassVariant, glassLens } = HOME;
  return (
    <main className={styles.page} data-theme="light">
      <BodyTheme theme="light" />
      <section className={styles.cover} data-theme="dark">
        {/* Drifts down slower than the page as the cover scrolls away (parallax). */}
        <Parallax mode="cover">
          <FadeImage
            src={cover.image}
            alt={cover.alt}
            fill
            preload
            sizes="100vw"
            className={styles.photo}
            style={{ objectPosition: cover.position }}
          />
        </Parallax>
        <div className={styles.scrim} aria-hidden />
        <SiteNav tone="light" overlay active="home" />
        <GlassName
          text={SITE.name}
          className={styles.name}
          variant={glassVariant}
          wave={glass}
          lens={glassLens}
        />
        <div className={styles.caption}>
          <span>{caption.left}</span>
          <span>{caption.right}</span>
        </div>
      </section>

      <section id={about.id} className={styles.about}>
        <div className={styles.portrait}>
          <FadeImage
            src={about.photo.src}
            alt={about.photo.alt}
            fill
            sizes={portraitSizes(about.photo.zoom)}
            className={styles.portraitImg}
            style={{
              objectPosition: about.photo.position,
              transform: `scale(${about.photo.zoom})`,
              transformOrigin: about.photo.position,
            }}
          />
        </div>
        <div className={styles.aboutBody}>
          <h2 className={styles.label}>{about.heading}</h2>
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <a
            href={SOCIALS.linkedin.href}
            target="_blank"
            rel="noreferrer"
            className={styles.social}
          >
            {SOCIALS.linkedin.label} ↗
          </a>
        </div>
      </section>
    </main>
  );
}
