"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import styles from "./FadeImage.module.css";

/** next/image that fades in once loaded. Use for every photo. */
export function FadeImage({
  className,
  alt,
  ...props
}: Omit<ImageProps, "onLoad" | "onError">) {
  const [loaded, setLoaded] = useState(false);
  const show = () => setLoaded(true);
  return (
    <Image
      {...props}
      alt={alt}
      className={`${styles.fade} ${className ?? ""}`}
      data-loaded={loaded ? "" : undefined}
      onLoad={show}
      onError={show} // so the alt text shows
    />
  );
}
