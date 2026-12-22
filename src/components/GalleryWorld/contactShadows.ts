/**
 * Depth-aware shadows for the soft gallery.
 *
 * Every card's shadow on the *background* lives on a ground layer under all cards
 * (GalleryWorld renders it; widest blur). This module draws the shadows a card casts
 * on the photos *behind* it, inside each receiver's frame (clipped to it), with blur
 * and drop scaled by the depth gap: a photo just behind gets a tight, close shadow,
 * one far behind a softer, longer one, and the background the softest.
 */

export interface ShadowCard {
  /** The card's frame element (photo box), used for its on-screen rect. */
  frame: HTMLElement;
  /** Element carrying --shadow-rgb / --shadow-a (set once the photo loads). */
  tintEl: HTMLElement;
  /** Reusable shadow boxes inside the frame's clipping layer. */
  slots: HTMLElement[];
  /** Parallax depth (higher = in front). */
  d: number;
}

/** Depth the background sits at, for the gap → blur ratio. Cards span 0.55–1. */
const GROUND_DEPTH = 0.25;
/** Shadow on the background (matches the ground layer CSS), in screen px. */
const GROUND_DROP = 20;
const GROUND_BLUR = 44;
/** Floor so even near-touching photos get a soft edge, in screen px. */
const MIN_BLUR = 3;

const DEFAULT_RGB = "22, 17, 15";
const DEFAULT_A = 0.14;

export function createContactShadows(cards: ShadowCard[]) {
  const cache = new Map<HTMLElement, string>();

  /** @param skip  card index that neither casts nor receives (e.g. one brought forward). */
  const update = (skip = -1) => {
    const rects = cards.map((c) => c.frame.getBoundingClientRect());

    cards.forEach((rc, j) => {
      const R = rects[j];
      const k = R.width / (rc.frame.offsetWidth || 1); // screen px per local px
      if (!k) return;

      // Casters: cards in front whose shadow can reach this frame.
      const casters: { i: number; t: number }[] = [];
      cards.forEach((cc, i) => {
        if (j === skip || i === skip || cc.d <= rc.d) return;
        const t = (cc.d - rc.d) / (cc.d - GROUND_DEPTH);
        const reach = GROUND_BLUR * t + GROUND_DROP * t + MIN_BLUR;
        const C = rects[i];
        if (
          C.right + reach < R.left ||
          C.left - reach > R.right ||
          C.bottom + reach < R.top ||
          C.top - reach > R.bottom
        )
          return;
        casters.push({ i, t });
      });
      // Nearest-in-depth first: those shadows are the sharpest and matter most.
      casters.sort((a, b) => a.t - b.t);

      rc.slots.forEach((slot, s) => {
        const hit = casters[s];
        let css = "";
        if (hit) {
          const cc = cards[hit.i];
          const C = rects[hit.i];
          const st = cc.tintEl.style;
          const rgb = st.getPropertyValue("--shadow-rgb") || DEFAULT_RGB;
          const a0 = parseFloat(st.getPropertyValue("--shadow-a")) || DEFAULT_A;
          // Closer surfaces catch a slightly denser shadow.
          const a = a0 * (1.25 - 0.45 * hit.t);
          const drop = (GROUND_DROP * hit.t) / k;
          const blur = Math.max(MIN_BLUR, GROUND_BLUR * hit.t) / k;
          const l = (C.left - R.left) / k,
            tp = (C.top - R.top) / k;
          const w = C.width / k,
            h = C.height / k;
          css =
            `${l.toFixed(1)}|${tp.toFixed(1)}|${w.toFixed(1)}|${h.toFixed(1)}|` +
            `0 ${(drop * 0.2).toFixed(1)}px ${(blur * 0.25).toFixed(1)}px rgba(${rgb}, ${(a * 0.5).toFixed(3)}), ` +
            `0 ${drop.toFixed(1)}px ${blur.toFixed(1)}px rgba(${rgb}, ${a.toFixed(3)})`;
        }
        if (cache.get(slot) === css) return;
        cache.set(slot, css);
        if (!css) {
          slot.style.display = "none";
          return;
        }
        const [l, tp, w, h, shadow] = css.split("|");
        Object.assign(slot.style, {
          display: "block",
          left: `${l}px`,
          top: `${tp}px`,
          width: `${w}px`,
          height: `${h}px`,
          boxShadow: shadow,
        });
      });
    });
  };

  return { update, dispose: () => cache.clear() };
}
