import type { ReactNode } from "react";
import { BodyTheme } from "@/components/BodyTheme";
import { FadeHtml } from "@/components/FadeImage/FadeHtml";
import { GlassName } from "@/components/GlassName/GlassName";
import {
  PhotoBackdrop,
  type Backdrop,
} from "@/components/PhotoBackdrop/PhotoBackdrop";
import { PostOutline } from "@/components/PostOutline/PostOutline";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav, type NavKey } from "@/components/SiteNav/SiteNav";
import { HOME } from "@/constants/home";
import { renderMarkdown } from "@/lib/markdown";
import styles from "./Article.module.css";

interface Props {
  title: string;
  /** Markdown. */
  body: string;
  /** Nav item to mark as current. */
  active: NavKey;
  back: { href: string; label: string };
  outline: { label: string; minimal?: boolean };
  /**
   * Photo behind the page: gives a full-screen hero (title in liquid glass, like the
   * home page), then the text on a frosted column. Without it: a plain paper page.
   */
  background?: Backdrop;
  /** Line under the hero title (photo pages). */
  subtitle?: string;
  /** Small details above the title (paper pages). */
  meta?: string[];
  /** Anything to show under the text. */
  children?: ReactNode;
}

/** Subtitle: same glass as the title, gentler warp for the smaller type. */
const SUBTITLE_GLASS = {
  ...HOME.glass,
  amplitude: 6,
  speedAmplitude: 4,
  chromaMax: 4,
};

/** Page layout for one piece of writing: blog posts and project write-ups. */
export function Article({
  title,
  body,
  active,
  back,
  outline,
  background,
  subtitle,
  meta = [],
  children,
}: Props) {
  const { html, headings } = renderMarkdown(body);
  const theme = background ? "dark" : "light";
  const longWord = title.split(/\s+/).some((w) => w.length > 8);

  return (
    <main
      className={`${styles.page} ${background ? styles.photoPost : ""}`}
      data-theme={theme}
    >
      <BodyTheme theme={theme} />
      {background && <PhotoBackdrop {...background} />}
      {background ? (
        <section className={styles.hero}>
          <SiteNav tone="light" overlay active={active} />
          {/* Upper-cased here, not in CSS: the glass canvas draws the text as given. */}
          <div className={styles.heroTitles}>
            <GlassName
              text={title.toUpperCase()}
              className={`${styles.heroTitle} ${longWord ? styles.longWord : ""}`}
              wave={HOME.glass}
              inFlow
            />
            {subtitle && (
              <GlassName
                text={subtitle}
                className={styles.heroDate}
                wave={SUBTITLE_GLASS}
                as="p"
                inFlow
              />
            )}
          </div>
        </section>
      ) : (
        <SiteNav active={active} />
      )}

      <article className={styles.postLayout}>
        {!background && (
          <header className={styles.postHead}>
            <div className={styles.postMeta}>
              {meta.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
            <h1 className={styles.postTitle}>{title}</h1>
          </header>
        )}

        <PostOutline
          headings={headings}
          label={outline.label}
          minimal={outline.minimal}
          className={`${styles.rail} ${outline.minimal ? styles.railMinimal : ""}`}
        />
        <div className={styles.postBody}>
          {/* Written by the site owner in /content, so raw HTML from our own renderer is fine. */}
          <FadeHtml html={html} />
          {children}
        </div>
      </article>

      <SiteFooter back={back} />
    </main>
  );
}
