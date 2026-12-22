/** Gallery page copy + photos. */

export interface GalleryCard {
  /** Shown as the card number; also the React key. */
  number: string;
  caption: string;
  /** Optional line under the caption (place, date, a note…). Wraps to the card width. */
  subtitle?: string;
  src?: string;
  alt?: string;
  /** Card width / height. Usually the photo's own ratio; set it to crop differently. */
  aspect: number;
  /**
   * Parallax depth 0.55–1 (1 = front: moves fastest, largest). Keep each card's depth
   * distinct (≥ 0.02 apart) so no two drift in lockstep.
   */
  depth: number;
}

/**
 * The photos: each appears once on the wall, which is sized from the screen so the same
 * photo is never on screen twice, even zoomed all the way out. Add a photo here (file in
 * public/images) and the layout makes room for it.
 */
const PHOTOS: GalleryCard[] = [
  {
    number: "01",
    depth: 1,
    caption: "LAKE OKUBETSU",
    src: "/images/lake_okubetsu.jpeg",
    alt: "Lake Okubetsu",
    aspect: 3 / 4,
  },
  {
    number: "02",
    depth: 0.8,
    caption: "ASAHIDAKE",
    src: "/images/asahidake.jpeg",
    alt: "Asahidake",
    aspect: 4 / 3,
  },
  {
    number: "03",
    depth: 0.92,
    caption: "JAPAN CAFÉ",
    src: "/images/japan-cafe.jpeg",
    alt: "Sarah at a café table with tea and a coffee float",
    aspect: 3 / 4,
  },
  {
    number: "04",
    depth: 0.84,
    caption: "SHIBAZAKURA",
    src: "/images/shibazakura.jpeg",
    alt: "Pink shibazakura fields and walking paths below forested hills",
    aspect: 4 / 3,
  },
  {
    number: "05",
    depth: 0.96,
    caption: "MT. FUJI",
    src: "/images/fuji.jpeg",
    alt: "Mount Fuji above a pine forest",
    aspect: 4 / 3,
  },
  {
    number: "06",
    depth: 0.78,
    caption: "SELF, RED",
    src: "/images/portrait.jpeg",
    alt: "Self portrait",
    aspect: 0.79,
  },
  {
    number: "07",
    depth: 0.88,
    caption: "GARDENS",
    src: "/images/gardens.jpeg",
    alt: "Stripes of red and purple flowers on rolling hills",
    aspect: 3 / 4,
  },
  {
    number: "08",
    depth: 0.98,
    caption: "FLOWER FIELD",
    src: "/images/portrait-2.jpeg",
    alt: "Sarah in a field of pink and white flowers",
    aspect: 4 / 3,
  },
  {
    number: "09",
    depth: 0.82,
    caption: "DUKE GARDENS",
    src: "/images/sarah-p-duke-gardens.jpeg",
    alt: "A path through autumn trees at Sarah P. Duke Gardens",
    aspect: 3 / 4,
  },
  {
    number: "10",
    depth: 0.9,
    caption: "PATCHWORK, HOKKAIDO",
    src: "/images/patchwork-hokkaido.jpeg",
    alt: "A hay-bale figure with a smiling face by a fence in the countryside",
    aspect: 3 / 4,
  },
];

export const GALLERY = {
  title: "GALLERY",
  motion: { autoDrift: true, driftSpeed: 9 },
  /** EXPERIMENT: semi-matte, slightly reflective photo finish (GalleryWorld/cardFinish.ts). false = off. */
  finish: true,
  hint: { drag: "DRAG TO MOVE", scroll: "SCROLL TO WANDER · ⌘ SCROLL TO ZOOM" },
  placeholder: "drop a photo",
  /** One card per photo; layout is computed from the screen (GalleryWorld/fitWall.ts). */
  cards: PHOTOS satisfies GalleryCard[],
} as const;
