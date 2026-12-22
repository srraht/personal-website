/**
 * EXPERIMENT — semi-matte photo finish for gallery cards.
 *
 * Self-contained: GalleryWorld only (1) renders <CardFinishLayer/> inside each frame
 * when `finish` is on and (2) calls createCardFinish() → update() each frame.
 * To remove: set GALLERY.finish = false, or delete this file + CardFinish.module.css
 * and the few lines marked `finish` in GalleryWorld.tsx.
 *
 * Writes CSS vars on each card element, consumed by CardFinish.module.css:
 *   --refl-angle --refl-rgb --refl-a     a nearby *front* photo's colour spilling onto this card's
 *                                        facing edge, like its shadow. Back photos never tint a
 *                                        front one.
 */

export interface FinishCard {
  el: HTMLElement;
  /** Card size in world px (frame + caption), before depth scale. */
  w: number;
  h: number;
  /** Depth scale applied to the card. */
  s: number;
  /** Stacking depth (higher = in front). */
  z: number;
  /** World-layer centre, kept current by the caller. */
  cx: number;
  cy: number;
  /** Light-ish version of the photo's colour ("r, g, b"), null for placeholders. */
  glow: string | null;
}

/** How far (screen px, edge to edge) a front photo's colour spills onto a card behind it. */
const REFLECT_RANGE = 120;
const REFLECT_MAX_ALPHA = 0.12;

export function createCardFinish(host: HTMLElement, cards: FinishCard[]) {
  const cache = new Map<HTMLElement, string>();

  /** zoom = the world layer's centre-origin scale. */
  const update = (zoom: number) => {
    const vw = host.clientWidth,
      vh = host.clientHeight;
    if (!vw || !vh) return;
    const hx = vw / 2,
      hy = vh / 2;

    // Screen-space boxes.
    const boxes = cards.map((c) => {
      const x = hx + (c.cx - hx) * zoom;
      const y = hy + (c.cy - hy) * zoom;
      const k = c.s * zoom;
      return { x, y, hw: (c.w * k) / 2, hh: (c.h * k) / 2 };
    });

    cards.forEach((c, i) => {
      const b = boxes[i];

      // Spill: nearest photo *in front of* this card (edge distance) tints the facing edge.
      let best = -1,
        bestD = Infinity;
      boxes.forEach((o, j) => {
        if (j === i || !cards[j].glow || cards[j].z <= c.z) return;
        const gx = Math.max(0, Math.abs(o.x - b.x) - o.hw - b.hw);
        const gy = Math.max(0, Math.abs(o.y - b.y) - o.hh - b.hh);
        const d = Math.hypot(gx, gy);
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      });
      let refl = "";
      if (best >= 0 && bestD < REFLECT_RANGE) {
        const o = boxes[best];
        // CSS angle pointing *away* from the neighbour, so the colour starts on the facing edge.
        const ang = (Math.atan2(o.x - b.x, -(o.y - b.y)) * 180) / Math.PI + 180;
        const a = REFLECT_MAX_ALPHA * (1 - bestD / REFLECT_RANGE);
        refl = `${ang.toFixed(0)}|${cards[best].glow}|${a.toFixed(3)}`;
      }

      if (cache.get(c.el) === refl) return;
      cache.set(c.el, refl);
      const st = c.el.style;
      if (refl) {
        const [ang, rgb, a] = refl.split("|");
        st.setProperty("--refl-angle", `${ang}deg`);
        st.setProperty("--refl-rgb", rgb);
        st.setProperty("--refl-a", a);
      } else {
        st.setProperty("--refl-a", "0");
      }
    });
  };

  const dispose = () => cache.clear();

  return { update, dispose };
}
