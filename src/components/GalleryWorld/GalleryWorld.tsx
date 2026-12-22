"use client";

import { useEffect, useRef } from "react";
import { ImageSlot } from "@/components/ImageSlot/ImageSlot";
import finishStyles from "./CardFinish.module.css";
import { createCardFinish, type FinishCard } from "./cardFinish";
import type { GalleryCard } from "@/constants/gallery";
import { createContactShadows } from "./contactShadows";
import { fitWall } from "./fitWall";
import styles from "./GalleryWorld.module.css";

/** One rendered size for every gallery image, so repeated photos share one download. */
const GALLERY_IMG_SIZES = "880px";

/** Shadow boxes per card for photos in front of it (soft tone). */
const CONTACT_SLOTS = 3;

/** Furthest zoom-out (⌘ scroll). The wall is sized so this view never shows a photo twice. */
const MIN_ZOOM = 0.9;
const MAX_ZOOM = 2.2;
/**
 * Parallax: while the wall moves, front cards lead and back cards trail by up to this
 * many px, then settle back into the even layout when it stops (so cards never bunch up).
 */
const PARALLAX_MAX = 60;
/** How strongly motion turns into lead, and how quickly the lead eases (per frame). */
const PARALLAX_GAIN = 18;
const PARALLAX_EASE = 0.08;
/** Depth that sits still; deeper cards trail, nearer ones lead. */
const PARALLAX_MID = 0.89;
/**
 * True parallax: each card's speed = 1 + (depth − MID) × this. With depths 0.78–1 that's
 * about ±13%, so front photos visibly slide over back ones as you drag (overlaps happen)
 * while the layout stays fairly even. Higher = stronger depth; 0 = all move together.
 */
const DEPTH_SPEED = 1.2;
/**
 * Parallax speeds differ, so over time cards drift into clumps. To keep the wall even,
 * cards closer than this share of the even spacing gently push apart (same repulsion
 * fitWall.ts lays them out with), at up to RELAX_SPEED px/s, so overlaps from a drag
 * still happen but untangle over a few seconds. RELAX_SPEED 0 = off.
 */
const RELAX_REACH = 0.85;
const RELAX_SPEED = 22;

/**
 * Click a card to bring it forward: it glides to the centre and grows to this share of
 * the view, the wall pauses and fades behind a veil. Click anywhere / Esc to send it back.
 */
const FOCUS_FILL = 0.82;
/** Max enlargement (so small cards don't blow up past their image's resolution). */
const FOCUS_MAX_SCALE = 2.6;
/** Ease per 60fps frame toward open/closed (higher = snappier); frame-rate independent. */
const FOCUS_EASE = 0.14;
/**
 * The card stays in its real stacking spot the whole time; a copy rides above the veil
 * and fades in/out over this first/last share of the motion. So on the way back it
 * cross-fades into the stack (sliding under any photo in front) instead of popping.
 */
const FOCUS_FADE = 0.35;
/** Veil opacity over the rest of the wall when a card is forward. */
const FOCUS_VEIL = 0.72;
/** A press that moves less than this (px) is a click, not a drag. */
const CLICK_SLOP = 6;

/**
 * Layout (fitWall.ts): share of the wall covered by cards, how far a card reaches past
 * its box (shadow + parallax), caption height, min gap between cards (px).
 */
const FIT = {
  coverage: 0.36,
  reach: 70 + PARALLAX_MAX,
  caption: 34,
  gap: 48,
  seed: 7,
};

/** Card scale by depth (back cards a bit smaller). */
const scaleOf = (d: number) => 0.62 + 0.38 * d;

interface Props {
  cards: ReadonlyArray<GalleryCard>;
  autoDrift?: boolean;
  driftSpeed?: number;
  placeholder: string;
  hint: { drag: string; scroll: string };
  /** classic: bordered cards (archived page). soft: borderless, shadowed, captions below (current). */
  tone?: "classic" | "soft";
  /** EXPERIMENT: semi-matte reflective photo finish (cardFinish.ts). */
  finish?: boolean;
}

/** Shadow tint tuning: saturation ceiling, and how much vivid tints fade. */
const TINT_MAX_SAT = 0.55;
const TINT_ALPHA = 0.34;
const TINT_VIVID_FADE = 0.4; // alpha × (1 − fade × saturation)

/**
 * Photo's dominant colour → a deep, softened tone for its shadow.
 * Saturation is capped and vivid tints get a lower alpha, so a red photo casts a
 * warm shade rather than a red glow. Returns CSS-ready rgb + alpha, or null.
 */
function shadowTint(
  img: HTMLImageElement,
): { rgb: string; alpha: string; glow: string } | null {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  try {
    ctx.drawImage(img, 0, 0, 16, 16);
    const d = ctx.getImageData(0, 0, 16, 16).data;
    // Weight vivid pixels more so the shadow takes the photo's dominant colour, not a grey average.
    let r = 0,
      g = 0,
      b = 0,
      wsum = 0;
    for (let i = 0; i < d.length; i += 4) {
      const pr = d[i],
        pg = d[i + 1],
        pb = d[i + 2];
      const chroma = (Math.max(pr, pg, pb) - Math.min(pr, pg, pb)) / 255;
      const w = 0.08 + chroma * chroma;
      r += pr * w;
      g += pg * w;
      b += pb * w;
      wsum += w;
    }
    const n = wsum;
    // To HSL, then deepen: keep hue, boost saturation, fix lightness low.
    const [h, sat] = rgbToHsl(r / n, g / n, b / n);
    const s = Math.min(TINT_MAX_SAT, sat * 1.2 + 0.06);
    return {
      rgb: hslToRgb(h, s, 0.3).join(", "),
      alpha: (TINT_ALPHA * (1 - TINT_VIVID_FADE * (s / TINT_MAX_SAT))).toFixed(
        3,
      ),
      /** Lighter version for reflections (finish experiment). */
      glow: hslToRgb(h, s, 0.62).join(", "),
    };
  } catch {
    return null; // tainted canvas (cross-origin) — keep the neutral shadow
  }
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h =
    max === r
      ? (g - b) / d + (g < b ? 6 : 0)
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255)) as [
    number,
    number,
    number,
  ];
}

/**
 * Infinite, draggable, parallax photo wall. Each photo appears once on a wall sized
 * from the screen (fitWall.ts), which repeats; depth controls parallax speed and scale.
 */
export function GalleryWorld({
  cards,
  autoDrift = true,
  driftSpeed = 9,
  placeholder,
  hint,
  tone = "classic",
  finish = false,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current,
      wl = worldRef.current;
    if (!host || !wl) return;

    const els = Array.from(wl.querySelectorAll<HTMLElement>(":scope > figure"));
    // soft tone: each card's background shadow sits on a ground layer under every card.
    const grounds = Array.from(
      wl.querySelectorAll<HTMLElement>("[data-ground] > div"),
    );
    const items = els.map((el, i) => {
      const c = cards[i];
      el.style.zIndex = String(Math.round(c.depth * 100));
      return {
        el,
        frame: el.querySelector<HTMLElement>("[data-frame]")!,
        ground: grounds[i] ?? null,
        d: c.depth,
        x: 0,
        y: 0,
        /** Box centre offset from the top-left (world px), set by layout(). */
        hw: 0,
        hh: 0,
        /** Accumulated spacing nudge (RELAX_*), world px. */
        ox: 0,
        oy: 0,
      };
    });

    // soft tone: shadows cast on photos behind, blur scaled by depth gap.
    const contact =
      tone === "soft"
        ? createContactShadows(
            items.map((it) => ({
              frame: it.frame,
              tintEl: it.el,
              slots: Array.from(
                it.el.querySelectorAll<HTMLElement>("[data-contact] > span"),
              ),
              d: it.d,
            })),
          )
        : null;

    // finish (experiment): per-card light state, kept in sync by place().
    const finishCards: FinishCard[] = items.map((it) => ({
      el: it.el,
      w: 0, // set by layout()
      h: 0,
      s: scaleOf(it.d),
      z: it.d,
      cx: 0,
      cy: 0,
      glow: null,
    }));
    const fin = finish ? createCardFinish(host, finishCards) : null;

    // soft tone: tint each card's shadow with its own photo's colour, so a photo in
    // front casts its shade onto whatever sits behind it.
    const tinted: { img: HTMLImageElement; onLoad: () => void }[] = [];
    if (tone === "soft") {
      for (const { el, ground } of items) {
        const img = el.querySelector("img");
        if (!img) continue;
        const onLoad = () => {
          delete ground?.dataset.pending;
          const tint = shadowTint(img);
          if (!tint) return;
          el.style.setProperty("--shadow-rgb", tint.rgb);
          el.style.setProperty("--shadow-a", tint.alpha);
          ground?.style.setProperty("--shadow-rgb", tint.rgb);
          ground?.style.setProperty("--shadow-a", tint.alpha);
          const fc = finishCards.find((f) => f.el === el);
          if (fc) fc.glow = tint.glow;
        };
        if (img.complete && img.naturalWidth) onLoad();
        else {
          // No shadow until there's a photo to cast it.
          if (ground) ground.dataset.pending = "";
          img.addEventListener("load", onLoad, { once: true });
        }
        tinted.push({ img, onLoad });
      }
    }

    const pan = { x: 0, y: 0 };
    // Bounded parallax: eased motion → per-card lead/trail by depth (see PARALLAX_*).
    const lastPan = { x: 0, y: 0 };
    const lead = { x: 0, y: 0 };
    const vel = { x: 0, y: 0 };
    let scale = 1;
    let dragging = false;
    let last: { x: number; y: number } | null = null;

    // Focus ("come forth"): which card is forward, and per moving card its eased
    // progress t, 0 (in place) → 1 (forward), plus its above-the-veil copy (FOCUS_FADE).
    const veil = wl.querySelector<HTMLElement>("[data-veil]");
    let focused = -1; // card that is (or is going) forward
    let focusOpen = false; // target state
    const active = new Map<number, { t: number; copy: HTMLElement }>();
    const makeCopy = (i: number) => {
      const copy = items[i].el.cloneNode(true) as HTMLElement;
      for (const a of ["tabindex", "role", "aria-label", "aria-expanded"])
        copy.removeAttribute(a);
      copy.setAttribute("aria-hidden", "true");
      copy.dataset.focused = "";
      copy.style.opacity = "0";
      // Nothing in front of a forward card: drop shadows/colour cast by its neighbours.
      copy.querySelector("[data-contact]")?.remove();
      copy.style.setProperty("--refl-a", "0");
      wl.appendChild(copy);
      return copy;
    };
    // Card under the press is read on pointerdown: pointer capture retargets pointerup.
    let press: { x: number; y: number; moved: boolean; card: number } | null =
      null;
    const open = (i: number) => {
      focused = i;
      focusOpen = true;
      vel.x = vel.y = 0;
      host.dataset.focus = "";
      const a = active.get(i);
      if (a) wl.appendChild(a.copy); // caught on its way back: lift above the others
      else active.set(i, { t: 0, copy: makeCopy(i) });
      items.forEach((it, j) =>
        it.el.setAttribute("aria-expanded", String(j === i)),
      );
    };
    const close = () => {
      focusOpen = false;
      focused = -1;
      delete host.dataset.focus;
      items.forEach((it) => it.el.setAttribute("aria-expanded", "false"));
    };
    const cardIndex = (t: EventTarget | null) => {
      const fig = (t as Element | null)?.closest?.("figure");
      return fig ? items.findIndex((it) => it.el === fig) : -1;
    };

    const down = (e: PointerEvent) => {
      press = {
        x: e.clientX,
        y: e.clientY,
        moved: false,
        card: cardIndex(e.target),
      };
      if (focusOpen) return; // a click while a card is forward just closes it
      dragging = true;
      last = { x: e.clientX, y: e.clientY };
      try {
        host.setPointerCapture(e.pointerId);
      } catch {
        // Pointer already gone (e.g. synthetic events); dragging still works without capture.
      }
    };
    const move = (e: PointerEvent) => {
      if (
        press &&
        Math.hypot(e.clientX - press.x, e.clientY - press.y) > CLICK_SLOP
      )
        press.moved = true;
      if (!dragging || !last) return;
      const dx = (e.clientX - last.x) / scale;
      const dy = (e.clientY - last.y) / scale;
      last = { x: e.clientX, y: e.clientY };
      pan.x -= dx;
      pan.y -= dy;
      vel.x = -dx;
      vel.y = -dy;
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      const p = press;
      press = null;
      if (!p || p.moved || e.type !== "pointerup") return;
      if (focusOpen) close();
      else if (p.card >= 0) open(p.card);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && focusOpen) {
        close();
        return;
      }
      if (e.key !== "Enter" && e.key !== " ") return;
      const i = cardIndex(e.target);
      if (i < 0) return;
      e.preventDefault();
      if (focusOpen && focused === i) close();
      else open(i);
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      if (focusOpen) return; // wall is paused while a card is forward
      if (e.ctrlKey || e.metaKey) {
        scale = Math.max(
          MIN_ZOOM,
          Math.min(MAX_ZOOM, scale * (1 - e.deltaY * 0.0022)),
        );
        wl.style.transform = `scale(${scale})`;
      } else {
        pan.x += e.deltaX / scale;
        pan.y += e.deltaY / scale;
      }
    };
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", up);
    host.addEventListener("wheel", wheel, { passive: false });
    host.addEventListener("keydown", key);

    // Layout from the screen size: wall = max zoom-out view + one card, so a photo is
    // never on screen twice and the repeat seam is always off-screen (fitWall.ts).
    let W = 1,
      H = 1,
      marginX = 0,
      marginY = 0,
      spacing = 1; // centre spacing of an even layout
    const layout = () => {
      const vw = host.clientWidth,
        vh = host.clientHeight;
      if (!vw || !vh) return;
      const fit = fitWall(cards, vw / MIN_ZOOM, vh / MIN_ZOOM, FIT);
      ({ width: W, height: H, marginX, marginY } = fit);
      spacing = Math.sqrt((W * H) / items.length);
      items.forEach((it, i) => {
        const r = fit.cards[i];
        it.el.style.width = `${r.width}px`;
        it.frame.style.height = `${r.height}px`;
        if (it.ground) {
          it.ground.style.width = `${r.width}px`;
          (it.ground.firstElementChild as HTMLElement).style.height =
            `${r.height}px`;
        }
      });
      // fitWall keeps every pair of cards apart (they move together, so no overlap sticks).
      items.forEach((it, i) => {
        it.x = fit.cards[i].x;
        it.y = fit.cards[i].y;
        it.ox = it.oy = 0;
        it.hw = fit.cards[i].width / 2;
        it.hh = it.el.offsetHeight / 2;
        if (it.ground) it.ground.style.height = `${it.el.offsetHeight}px`;
        finishCards[i].w = fit.cards[i].width;
        finishCards[i].h = it.el.offsetHeight;
      });
      for (const [i, a] of active) {
        a.copy.style.width = items[i].el.style.width;
        a.copy.querySelector<HTMLElement>("[data-frame]")!.style.height =
          items[i].frame.style.height;
      }
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(host);

    const mod = (v: number, n: number) => ((v % n) + n) % n;
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const speedOf = (d: number) => 1 + (d - PARALLAX_MID) * DEPTH_SPEED;
    /** Shortest wrapped difference in a period of n, in [-n/2, n/2]. */
    const wrap = (v: number, n: number) => v - n * Math.round(v / n);

    // Spacing upkeep (RELAX_*): soft repulsion between card centres on the wrapped wall.
    const relax = (dt: number) => {
      if (!dt || !RELAX_SPEED) return;
      const reach = spacing * RELAX_REACH;
      const n = items.length;
      const cx = items.map((c) => c.x + c.ox - pan.x * speedOf(c.d) + c.hw);
      const cy = items.map((c) => c.y + c.oy - pan.y * speedOf(c.d) + c.hh);
      const fx = new Array<number>(n).fill(0),
        fy = new Array<number>(n).fill(0);
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const dx = wrap(cx[j] - cx[i], W),
            dy = wrap(cy[j] - cy[i], H);
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= reach) continue;
          const push = (reach - d) / reach;
          const ux = (dx / d) * push,
            uy = (dy / d) * push;
          fx[i] -= ux;
          fy[i] -= uy;
          fx[j] += ux;
          fy[j] += uy;
        }
      items.forEach((c, i) => {
        // Ease in with the push, capped at RELAX_SPEED.
        const f = Math.hypot(fx[i], fy[i]);
        if (!f) return;
        const v = (Math.min(1, f) * RELAX_SPEED * dt) / f;
        c.ox = (c.ox + fx[i] * v) % W;
        c.oy = (c.oy + fy[i] * v) % H;
      });
    };
    const place = () => {
      const vw = host.clientWidth,
        vh = host.clientHeight;
      // Visible world rect at the current zoom (scaled about the centre), minus margin.
      const left = vw / 2 - vw / (2 * scale) - marginX;
      const top = vh / 2 - vh / (2 * scale) - marginY;
      items.forEach((c, i) => {
        const px = lead.x * (c.d - PARALLAX_MID),
          py = lead.y * (c.d - PARALLAX_MID);
        // Each card's copies stay one wall apart whatever its speed, so a photo is
        // still never on screen twice, and the seam stays off-screen.
        const sp = speedOf(c.d);
        const x = left + mod(c.x + c.ox - pan.x * sp - px - left, W);
        const y = top + mod(c.y + c.oy - pan.y * sp - py - top, H);
        let tx = x,
          ty = y,
          k = scaleOf(c.d);
        const a = active.get(i);
        if (a) {
          // Forward spot: centred in view, as large as FOCUS_FILL of it allows.
          const ow = c.el.offsetWidth,
            oh = c.el.offsetHeight;
          const kf = Math.min(
            FOCUS_MAX_SCALE,
            (FOCUS_FILL * vw) / (ow * scale),
            (FOCUS_FILL * vh) / (oh * scale),
          );
          const e = smooth(a.t);
          tx = x + (vw / 2 - ow / 2 - x) * e;
          ty = y + (vh / 2 - oh / 2 - y) * e;
          k = k + (kf - k) * e;
        }
        const tf = `translate3d(${tx}px,${ty}px,0) scale(${k})`;
        c.el.style.transform = tf;
        if (c.ground) c.ground.style.transform = tf;
        if (a) {
          a.copy.style.transform = tf;
          a.copy.style.opacity = String(smooth(Math.min(1, a.t / FOCUS_FADE)));
        }
        if (fin) {
          const f = finishCards[i];
          f.cx = x + f.w / 2;
          f.cy = y + f.h / 2;
        }
      });
    };

    const drift = autoDrift ? driftSpeed : 0;
    let t0: number | null = null;
    let raf = 0;
    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      const dt = t0 === null ? 0 : Math.min(0.05, (ts - t0) / 1000);
      t0 = ts;
      // Focus easing; the wall holds still while a card is forward or moving.
      const ease = 1 - Math.pow(1 - FOCUS_EASE, dt * 60);
      let veilE = 0;
      for (const [i, a] of active) {
        const target = focusOpen && i === focused ? 1 : 0;
        a.t += (target - a.t) * ease;
        if (!target && a.t < 0.001) {
          a.copy.remove();
          active.delete(i);
          continue;
        }
        veilE = Math.max(veilE, smooth(a.t));
      }
      if (veil) veil.style.opacity = String(veilE * FOCUS_VEIL);
      if (!dragging && active.size === 0) {
        pan.x += vel.x + drift * dt;
        pan.y += vel.y + drift * 0.35 * dt;
        vel.x *= 0.92;
        vel.y *= 0.92;
        if (Math.abs(vel.x) < 0.02) vel.x = 0;
        if (Math.abs(vel.y) < 0.02) vel.y = 0;
      }
      // Ease the lead toward current motion; cap so |offset| ≤ PARALLAX_MAX.
      const cap = PARALLAX_MAX / (1 - PARALLAX_MID);
      const clamp = (v: number) => Math.max(-cap, Math.min(cap, v));
      lead.x +=
        (clamp((pan.x - lastPan.x) * PARALLAX_GAIN) - lead.x) * PARALLAX_EASE;
      lead.y +=
        (clamp((pan.y - lastPan.y) * PARALLAX_GAIN) - lead.y) * PARALLAX_EASE;
      lastPan.x = pan.x;
      lastPan.y = pan.y;
      if (active.size === 0) relax(dt);
      place();
      fin?.update(scale);
      contact?.update();
    };
    raf = requestAnimationFrame(loop);
    place();
    host.dataset.ready = "";

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      host.removeEventListener("wheel", wheel);
      host.removeEventListener("keydown", key);
      for (const t of tinted) t.img.removeEventListener("load", t.onLoad);
      fin?.dispose();
      contact?.dispose();
      for (const a of active.values()) a.copy.remove();
    };
  }, [cards, autoDrift, driftSpeed, tone, finish]);

  return (
    <div
      ref={hostRef}
      className={`${styles.host} ${tone === "soft" ? styles.soft : ""}`}
    >
      <div ref={worldRef} className={styles.world}>
        {tone === "soft" && (
          <div className={styles.groundLayer} data-ground aria-hidden>
            {cards.map((c) => (
              <div key={c.number} className={styles.groundCard}>
                <div className={styles.groundShadow} />
              </div>
            ))}
          </div>
        )}
        {/* Fades the wall behind a card brought forward (opacity set per frame). */}
        <div className={styles.veil} data-veil aria-hidden />
        {cards.map((c) => (
          <figure
            key={c.number}
            className={styles.card}
            tabIndex={0}
            role="button"
            aria-label={`${c.caption}: view`}
            aria-expanded={false}
          >
            <figcaption className={styles.caption}>
              <span className={styles.captionRow}>
                <span>{c.caption}</span>
                <span className={styles.num}>{c.number}</span>
              </span>
              {c.subtitle && (
                <span className={styles.subtitle}>{c.subtitle}</span>
              )}
            </figcaption>
            <div className={styles.frame} data-frame>
              <ImageSlot
                src={c.src}
                alt={c.alt ?? c.caption}
                placeholder={placeholder}
                sizes={GALLERY_IMG_SIZES}
                eager
              />
              {tone === "soft" && (
                <div className={styles.contact} data-contact aria-hidden>
                  {Array.from({ length: CONTACT_SLOTS }, (_, n) => (
                    <span key={n} />
                  ))}
                </div>
              )}
              {finish && <div className={finishStyles.finish} aria-hidden />}
            </div>
          </figure>
        ))}
      </div>
      <div className={styles.hint}>
        <span>{hint.drag}</span>
        <span className={styles.hintSoft}>{hint.scroll}</span>
      </div>
    </div>
  );
}
