/** Home page copy. */
export const HOME = {
  cover: {
    image: "/images/fuji.jpeg",
    alt: "Mount Fuji above a pine forest and green meadow under a clear blue sky",
    /** CSS object-position: keeps the peak in frame on tall/narrow screens. */
    position: "50% 62%",
  },
  /** Bottom strip under the name. */
  caption: {
    left: "ENGINEER · MUSICIAN · ARTIST",
    right: "BASED IN DURHAM, NC",
  },
  /** About section under the cover. */
  about: {
    id: "about",
    heading: "ABOUT",
    photo: {
      src: "/images/portrait-2.jpeg",
      alt: "Sarah smiling in a field of pink and white moss phlox",
      /** Crop focus (CSS object-position) — also the point the zoom scales around. */
      position: "47% 50%",
      /** Zoom into the crop: 1 = no zoom, 1.5 = 50% closer. */
      zoom: 2,
    },
    paragraphs: [
      "I'm a software engineer with interests in applied AI, quantitative finance, and music. I graduated from Duke University with a background in computer science and economics and will be joining Palantir as a Forward Deployed Engineer in New York.",
      "Outside of work, I'm a music lover, a serial karaoker, and a visual artist.",
    ],
  },
  /** Name effect: "wave" (current) or "lens" (previous round magnifier). */
  glassVariant: "wave" as "wave" | "lens",
  /** Settings for the previous "lens" variant. */
  glassLens: {
    radius: 190,
    bulge: 0.38,
    ripple: 5,
    dispersion: 0.05,
  },
  /**
   * "wave" variant: one subtle 45° lump on a damped spring (see GlassWave in GlassName.tsx).
   * stiffness/damping = momentum feel; maxSpeed = soft speed cap; pointer height sets RGB split.
   */
  glass: {
    width: 80,
    length: 340,
    amplitude: 16,
    speedAmplitude: 10,
    stiffness: 38,
    damping: 9,
    maxSpeed: 900,
    chromaMax: 7,
    chromaOpacity: 0.7,
    textOpacity: 0.88,
    /** Warm fringe hue: 0 = red (cool side cyan), ~0.45 = orange (cool side azure). */
    warmth: 0.45,
  },
} as const;
