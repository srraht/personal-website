import type { CSSProperties } from "react";
import { FadeImage } from "@/components/FadeImage/FadeImage";
import { Parallax } from "@/components/Parallax/Parallax";
import { photoTint } from "./photoTint";
import styles from "./PhotoBackdrop.module.css";

export interface Backdrop {
  src: string;
  alt: string;
  /** CSS object-position, e.g. "50% 40%". */
  position: string;
  /**
   * How much to darken the photo so white text reads, 0–1 (0 = untouched).
   * Bright, busy photos want more (~0.3); dark ones less (~0.15).
   */
  scrim: number;
}

/**
 * Full-screen photo fixed behind the page; everything scrolls over it.
 * Sits at z-index −1, so the page root needs its own stacking context
 * (`position: relative; isolation: isolate`).
 *
 * Darkening is a darker version of the photo's own colour, multiplied over it
 * (keeps its saturation, unlike a black overlay). The same hue, much darker, is
 * published as --photo-shade for frosted panels (--frost-bg).
 */
export async function PhotoBackdrop({ src, alt, position, scrim }: Backdrop) {
  const { tint, shade } = await photoTint(src);
  return (
    <div
      className={styles.bg}
      style={{ "--scrim": scrim, "--tint": tint } as CSSProperties}
      aria-hidden
    >
      <style>{`:root{--photo-shade:${shade};}`}</style>
      {/* Rises a little over the length of the page (parallax). */}
      <Parallax mode="fixed">
        <FadeImage
          src={src}
          alt={alt}
          fill
          preload
          sizes="100vw"
          className={styles.img}
          style={{ objectPosition: position }}
        />
      </Parallax>
      <div className={styles.scrim} />
      <div className={styles.band} />
    </div>
  );
}
