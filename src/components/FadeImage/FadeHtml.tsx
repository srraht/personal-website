"use client";

import { useEffect, useRef } from "react";
import styles from "./FadeImage.module.css";

/**
 * Trusted HTML (our own Markdown renderer) whose images fade in like FadeImage.
 * They're plain <img> tags, so the class is added here rather than by React.
 */
export function FadeHtml({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ac = new AbortController();
    for (const img of ref.current?.querySelectorAll("img") ?? []) {
      if (img.complete) continue; // already on screen: don't blink it out
      const show = () => {
        img.dataset.loaded = "";
      };
      img.classList.add(styles.fade);
      img.addEventListener("load", show, { signal: ac.signal });
      img.addEventListener("error", show, { signal: ac.signal });
    }
    return () => ac.abort();
  }, [html]);

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
