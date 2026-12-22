"use client";

import { useEffect, useRef } from "react";

interface Props {
  src: string;
  focusY?: number;
  startCols?: number;
  revealSeconds?: number;
  gridGap?: boolean;
  drift?: boolean;
  className?: string;
}

const PALETTE: [number, number, number][] = [
  [216, 40, 28],
  [138, 26, 18],
  [26, 18, 16],
  [244, 239, 231],
  [201, 138, 42],
  [92, 68, 58],
];

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

interface Bit {
  x: number; y: number; vx: number; amp: number; freq: number; phase: number; size: number; color: string;
}

/**
 * Home hero: portrait resolves from a coarse, palette-quantised pixel grid
 * into the full photograph, then pixels drift off the bottom edge.
 */
export function PixelHero({
  src,
  focusY = 0.6,
  startCols = 26,
  revealSeconds = 2.6,
  gridGap = true,
  drift = true,
  className,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const off = document.createElement("canvas");
    let img: HTMLImageElement | null = null;
    let raf = 0;
    let t0: number | null = null;
    let p = 0;
    let time = 0;
    let bits: Bit[] | null = null;
    let bitsW = 0, bitsH = 0;

    const drawDrift = (ctx: CanvasRenderingContext2D, w: number, h: number, amount: number) => {
      const g = 9, band = Math.min(150, h * 0.22);
      if (!bits || bitsW !== w || bitsH !== h) {
        bitsW = w; bitsH = h;
        const n = Math.round((w / g) * 1.5);
        bits = [];
        for (let i = 0; i < n; i++) {
          const hole = i % 5 < 3;
          bits.push({
            x: Math.random() * w,
            y: h - band + Math.pow(Math.random(), 0.6) * band,
            vx: (12 + Math.random() * 34) * (Math.random() < 0.5 ? -1 : 1),
            amp: 4 + Math.random() * 16,
            freq: 0.4 + Math.random() * 1.4,
            phase: Math.random() * 6.283,
            size: Math.random() < 0.25 ? g * 2 : g,
            color: hole ? "#fbfaf8" : `rgb(${PALETTE[i % PALETTE.length].join(",")})`,
          });
        }
      }
      ctx.globalAlpha = amount;
      for (const b of bits) {
        let x = (b.x + time * b.vx) % w;
        if (x < 0) x += w;
        const y = b.y + Math.sin(time * b.freq + b.phase) * b.amp;
        ctx.fillStyle = b.color;
        ctx.fillRect(Math.round(x / g) * g, Math.round(y / g) * g, b.size, b.size);
      }
      ctx.globalAlpha = 1;
    };

    const draw = () => {
      if (!img) return;
      const w = c.clientWidth, h = c.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
      if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; }
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const e = p * p * (3 - 2 * p);
      const sc = Math.max(8, startCols);
      const cols = Math.round(sc + (170 - sc) * e);
      const cell = w / cols;
      const rows = Math.ceil(h / cell);

      off.width = cols; off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      octx.clearRect(0, 0, cols, rows);
      const s = Math.max(cols / img.width, rows / img.height);
      const iw = img.width * s, ih = img.height * s;
      octx.drawImage(img, (cols - iw) / 2, (rows - ih) * focusY, iw, ih);
      const data = octx.getImageData(0, 0, cols, rows).data;

      const q = 1 - e;
      const fade = Math.max(0, Math.min(1, (e - 0.7) / 0.3));
      const gapFade = 1 - fade;
      const gap = !gridGap ? 0 : cell > 5 && gapFade > 0.35 ? 1 : 0;
      const erode = (1 - e) * (1 - fade);

      for (let y = 0; y < rows; y++) {
        const t = Math.max(0, Math.min(1, (y / rows - 0.58) / 0.42)) * erode;
        for (let x = 0; x < cols; x++) {
          if (t > 0 && hash(x, y) < t * t * 1.35) continue;
          const i = (y * cols + x) * 4;
          let r = data[i], g = data[i + 1], b = data[i + 2];
          if (q > 0.01) {
            let best = PALETTE[0], bd = Infinity;
            for (const p0 of PALETTE) {
              const d = (p0[0] - r) ** 2 + (p0[1] - g) ** 2 + (p0[2] - b) ** 2;
              if (d < bd) { bd = d; best = p0; }
            }
            r += (best[0] - r) * q; g += (best[1] - g) * q; b += (best[2] - b) * q;
          }
          ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
          ctx.fillRect(Math.floor(x * cell), Math.floor(y * cell), Math.ceil(cell) - gap, Math.ceil(cell) - gap);
        }
      }
      if (fade > 0) {
        const fs = Math.max(w / img.width, h / img.height);
        const fw = img.width * fs, fh = img.height * fs;
        ctx.globalAlpha = fade * fade * (3 - 2 * fade);
        ctx.drawImage(img, (w - fw) / 2, (h - fh) * focusY, fw, fh);
        ctx.globalAlpha = 1;
      }
      if (fade > 0 && drift) drawDrift(ctx, w, h, fade);
    };

    const image = new Image();
    image.onload = () => { img = image; draw(); };
    image.src = src;

    const dur = revealSeconds * 1000;
    const loop = (ts: number) => {
      if (t0 === null) t0 = ts;
      p = Math.min(1, (ts - t0) / dur);
      time = (ts - t0) / 1000;
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [src, focusY, startCols, revealSeconds, gridGap, drift]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
