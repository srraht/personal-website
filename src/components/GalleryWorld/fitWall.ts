/**
 * Lays the photos out on a wall sized from the screen, each photo exactly once, spaced
 * evenly but organically (no grid, no clusters).
 *
 * The wall repeats, so a photo's copies are always one wall-width / wall-height apart.
 * Making the wall = (view at max zoom-out) + (largest card + reach) in each direction
 * means two copies of a photo are never on screen together, and the repeat seam is
 * always off-screen (no pop-in).
 *
 * Spacing: cards start at seeded random spots and repel each other on the wrapped wall
 * until they settle evenly (like magnets on a fridge), then any overlap is removed.
 */

export interface FitCard {
  /** Width / height of the photo area. */
  aspect: number;
}

export interface FitOptions {
  /** Share of the wall's area the cards (photo + caption) cover, 0–1. */
  coverage: number;
  /**
   * How far past its box a card can reach (shadow + motion), px. Becomes part of the
   * seam margin, so nothing pops in at the wall's repeat seam.
   */
  reach: number;
  /** Caption height below each photo (px). */
  caption: number;
  /** Minimum clear space between cards (px). */
  gap: number;
  seed: number;
}

export interface FitResult {
  /** Wall size = repeat period. */
  width: number;
  height: number;
  /** Seam margins: how far a card + reach can extend past its box origin. */
  marginX: number;
  marginY: number;
  cards: { x: number; y: number; width: number; height: number }[];
}

/** Small seeded PRNG (mulberry32), so the layout is stable across renders. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shortest wrapped difference in a period of n, in [-n/2, n/2]. */
const wrap = (v: number, n: number) => v - n * Math.round(v / n);

/**
 * @param viewW / viewH  visible area in world px at the furthest zoom-out.
 */
export function fitWall(
  cards: readonly FitCard[],
  viewW: number,
  viewH: number,
  o: FitOptions,
): FitResult {
  const n = cards.length;
  const rand = rng(o.seed);

  // Card size from an equal share of the wall; the wall depends on the largest card,
  // so iterate to a fixed point (converges in a few steps).
  let W = viewW * 1.4,
    H = viewH * 1.4;
  let sizes: { w: number; h: number }[] = [];
  for (let it = 0; it < 12; it++) {
    const share = (o.coverage * W * H) / n; // photo + caption
    sizes = cards.map(({ aspect }) => {
      // Solve w·(w/aspect + caption) = share for w.
      const b = o.caption * aspect;
      const w = (-b + Math.sqrt(b * b + 4 * share * aspect)) / 2;
      return { w, h: w / aspect };
    });
    const maxW = Math.max(...sizes.map((s) => s.w));
    const maxH = Math.max(...sizes.map((s) => s.h + o.caption));
    W = viewW + maxW + o.reach;
    H = viewH + maxH + o.reach;
  }
  const boxes = sizes.map((s) => ({ w: s.w, h: s.h + o.caption }));

  // Even, organic spacing: seeded random start, then soft repulsion on the torus.
  // Distance is measured in "card units" (box metric) so tall and wide cards space
  // fairly; the target is the spacing an even arrangement would have.
  const pts = boxes.map(() => ({ x: rand() * W, y: rand() * H }));
  const ideal = Math.sqrt((W * H) / n); // centre spacing of an even layout
  for (let it = 0; it < 400; it++) {
    const step = 0.5 * (1 - it / 400) + 0.05;
    const f = pts.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = wrap(pts[j].x - pts[i].x, W);
        const dy = wrap(pts[j].y - pts[i].y, H);
        const d = Math.hypot(dx, dy) || 0.01;
        if (d >= ideal) continue;
        const push = ((ideal - d) / ideal) * step * ideal * 0.25;
        const ux = dx / d,
          uy = dy / d;
        f[i].x -= ux * push;
        f[i].y -= uy * push;
        f[j].x += ux * push;
        f[j].y += uy * push;
      }
    pts.forEach((p, i) => {
      p.x = (p.x + f[i].x + W) % W;
      p.y = (p.y + f[i].y + H) % H;
    });
  }

  // Hard pass: no two cards may overlap (they move together, so overlaps would stay).
  for (let it = 0; it < 200; it++) {
    let moved = false;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = wrap(pts[j].x - pts[i].x, W);
        const dy = wrap(pts[j].y - pts[i].y, H);
        const ox = (boxes[i].w + boxes[j].w) / 2 + o.gap - Math.abs(dx);
        const oy = (boxes[i].h + boxes[j].h) / 2 + o.gap - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (ox < oy) {
          const s = (dx >= 0 ? 1 : -1) * (ox / 2 + 0.5);
          pts[i].x -= s;
          pts[j].x += s;
        } else {
          const s = (dy >= 0 ? 1 : -1) * (oy / 2 + 0.5);
          pts[i].y -= s;
          pts[j].y += s;
        }
      }
    if (!moved) break;
  }

  const maxW = Math.max(...boxes.map((b) => b.w));
  const maxH = Math.max(...boxes.map((b) => b.h));
  return {
    width: W,
    height: H,
    marginX: maxW + o.reach,
    marginY: maxH + o.reach,
    cards: pts.map((p, i) => ({
      x: Math.round(p.x - boxes[i].w / 2),
      y: Math.round(p.y - boxes[i].h / 2),
      width: Math.round(sizes[i].w),
      height: Math.round(sizes[i].h),
    })),
  };
}
