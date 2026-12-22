/** Server-only (reads the image with sharp): use from server components. */
import path from "node:path";
import sharp from "sharp";

/** Photo-coloured tones, as "r, g, b" strings for rgba()/rgb(). */
export interface PhotoTint {
  /** Mid-dark version of the photo's colour, multiplied over it (PhotoBackdrop scrim). */
  tint: string;
  /** Much darker version, behind frosted panels. */
  shade: string;
}

/** Lightness of each tone (0–1). Lower tint = more darkening per unit of scrim. */
const TINT_L = 0.35;
const SHADE_L = 0.12;
/** Saturation ceiling, so a very vivid photo doesn't get a neon cast. */
const MAX_SAT = 0.7;

const NEUTRAL: PhotoTint = { tint: "89, 89, 89", shade: "31, 31, 31" };
const cache = new Map<string, Promise<PhotoTint>>();

/** Dominant colour of a /public image → darker tones of it (cached per src). */
export function photoTint(src: string): Promise<PhotoTint> {
  let p = cache.get(src);
  if (!p) {
    p = measure(src).catch(() => NEUTRAL);
    cache.set(src, p);
  }
  return p;
}

async function measure(src: string): Promise<PhotoTint> {
  const file = path.join(process.cwd(), "public", src);
  const { data } = await sharp(file)
    .resize(24, 24, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // Weight vivid pixels more, so the tone follows the photo's colour, not a grey average.
  let r = 0,
    g = 0,
    b = 0,
    wsum = 0;
  for (let i = 0; i < data.length; i += 3) {
    const pr = data[i],
      pg = data[i + 1],
      pb = data[i + 2];
    const chroma = (Math.max(pr, pg, pb) - Math.min(pr, pg, pb)) / 255;
    const w = 0.08 + chroma * chroma;
    r += pr * w;
    g += pg * w;
    b += pb * w;
    wsum += w;
  }
  const [h, s] = rgbToHsl(r / wsum, g / wsum, b / wsum);
  const sat = Math.min(MAX_SAT, s * 1.3 + 0.1);
  return {
    tint: hslToRgb(h, sat, TINT_L).join(", "),
    shade: hslToRgb(h, sat, SHADE_L).join(", "),
  };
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
