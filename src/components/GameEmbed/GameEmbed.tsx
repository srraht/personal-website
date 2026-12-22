"use client";

import { useState } from "react";
import { FadeImage } from "@/components/FadeImage/FadeImage";
import styles from "./GameEmbed.module.css";

export interface Game {
  title: string;
  /** Embed address (itch.io: game page → Embed). Changes if the game is re-uploaded as a new file. */
  src: string;
  /** The game's own page. */
  page: string;
  /** /public image shown until the visitor presses play. */
  cover: string;
}

/**
 * A browser game that only downloads once you press play. Screens narrower than the
 * game (it draws at a fixed 960×600) open its own page instead.
 */
export function GameEmbed({ title, src, page, cover }: Game) {
  const [playing, setPlaying] = useState(false);
  const poster = (
    <>
      <FadeImage src={cover} alt="" fill sizes="(max-width: 1080px) 100vw, 1000px" className={styles.cover} />
      <span className={styles.play}>Play</span>
    </>
  );

  return (
    <div className={styles.wrap}>
      <div className={styles.wide}>
        {playing ? (
          <iframe
            className={styles.frame}
            src={src}
            title={title}
            allow="autoplay; fullscreen; gamepad"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className={styles.poster}
            onClick={() => setPlaying(true)}
            aria-label={`Play ${title}`}
          >
            {poster}
          </button>
        )}
      </div>
      <a
        href={page}
        target="_blank"
        rel="noreferrer"
        className={`${styles.narrow} ${styles.poster}`}
        aria-label={`Play ${title} on itch.io`}
      >
        {poster}
      </a>
      <a href={page} target="_blank" rel="noreferrer" className={styles.link}>
        Open on itch.io ↗
      </a>
    </div>
  );
}
