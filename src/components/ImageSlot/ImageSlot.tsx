import { FadeImage } from "@/components/FadeImage/FadeImage";
import styles from "./ImageSlot.module.css";

interface Props {
  src?: string;
  alt?: string;
  placeholder: string;
  /** Position absolute inside a relatively-positioned, sized parent. */
  className?: string;
  /** Rendered width hint for next/image's srcset (CSS sizes syntax). */
  sizes?: string;
  /** Load right away instead of when scrolled near (for things that move into view). */
  eager?: boolean;
}

/** Fills its parent; shows the image or a labelled placeholder when there isn't one yet. */
export function ImageSlot({
  src,
  alt = "",
  placeholder,
  className,
  sizes = "50vw",
  eager = false,
}: Props) {
  return (
    <div className={`${styles.slot} ${className ?? ""}`}>
      {src ? (
        <FadeImage
          className={styles.img}
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : undefined}
          draggable={false}
        />
      ) : (
        <div className={styles.empty} aria-label={placeholder}>
          {placeholder}
        </div>
      )}
    </div>
  );
}
