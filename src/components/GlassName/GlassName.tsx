"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import styles from "./GlassName.module.css";

export interface GlassWave {
  /** Thickness of the lump across the 45° ridge (CSS px, gaussian σ). */
  width: number;
  /** Length of the lump along the ridge, toward the upper-right (CSS px, gaussian σ). */
  length: number;
  /** Push toward the upper-right at rest while hovering (CSS px). */
  amplitude: number;
  /** Extra displacement while moving at max speed (CSS px). */
  speedAmplitude: number;
  /** Spring pull toward the pointer (1/s²). Higher = snappier. */
  stiffness: number;
  /** Spring damping (1/s). Lower = more glide/overshoot; ≈ 2·√stiffness = no overshoot. */
  damping: number;
  /** Soft cap on lump speed (CSS px/s) — fast flicks ease into this instead of jumping. */
  maxSpeed: number;
  /** Max RGB split (CSS px) — reached with the pointer at the bottom of the cover. */
  chromaMax: number;
  /** 0–1 opacity of the coloured fringe. */
  chromaOpacity: number;
  /** 0–1 opacity of the letters themselves. */
  textOpacity: number;
  /** Warm fringe hue: 0 = red (cool side cyan), ~0.45 = orange (cool side azure). */
  warmth: number;
}

const DEFAULT_WAVE: GlassWave = {
  width: 80,
  length: 340,
  amplitude: 16,
  speedAmplitude: 10,
  stiffness: 38,
  damping: 9,
  maxSpeed: 900,
  chromaMax: 7,
  chromaOpacity: 0.7,
  textOpacity: 0.95,
  warmth: 0.45,
};

/** Previous look: round convex lens that follows the pointer. */
export interface GlassLens {
  /** Lens radius (CSS px). */
  radius: number;
  /** 0–1 magnification strength. */
  bulge: number;
  /** Ripple amplitude inside the lens (CSS px). */
  ripple: number;
  /** Chromatic split between channels (fraction of the warp offset). */
  dispersion: number;
}

const DEFAULT_LENS: GlassLens = {
  radius: 190,
  bulge: 0.38,
  ripple: 5,
  dispersion: 0.05,
};

export type GlassVariant = "wave" | "lens";

/** Continuous marquee: the text repeats as [solid · outlined ·] and slides left forever. */
export interface GlassMarquee {
  /** Seconds to slide one [solid · outlined ·] pattern. */
  loopSeconds: number;
}

/** Pattern copies in the DOM (fallback CSS animation loops at −50%, so keep it even). */
const MARQUEE_COPIES = 4;

interface Props {
  text: string;
  /** Class for the <h1> — controls font, size, position. */
  className?: string;
  /** wave: 45° ribbed glass (default). lens: round magnifier following the pointer. */
  variant?: GlassVariant;
  wave?: Partial<GlassWave>;
  lens?: Partial<GlassLens>;
  /**
   * Turn the name into a scrolling marquee (wave variant only). The layer then sits in
   * the flow (its height = the text's), clips sideways, and the title is decorative
   * (aria-hidden): give the page its own heading.
   */
  marquee?: GlassMarquee;
  /**
   * Sit in the flow (layer height = the title's) instead of filling a positioned
   * parent. Marquee mode always does.
   */
  inFlow?: boolean;
  /** Element for the text (default h1). Use "p" for a subtitle. */
  as?: "h1" | "h2" | "p";
}

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/** "wave" variant: one ridge-shaped lump at 45°, like a single ripple in the glass. */
const FRAG_WAVE = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uMouse;     // lump centre (spring-follows the pointer)
uniform float uAmt;      // hover presence 0..1
uniform float uAmp;      // peak displacement px
uniform float uWidth;
uniform float uLength;
uniform float uChroma;   // RGB split px (driven by pointer y)
uniform float uChromaOpacity;
uniform float uTextOpacity;
uniform float uWarmth;
uniform vec2 uTexRes;    // texture size, CSS px (= uRes unless marquee)
uniform float uPeriod;   // marquee: pattern width in the texture, px (0 = off)
uniform float uScroll;   // marquee: current slide, px
varying vec2 vUv;

vec4 tex(vec2 q) {
  if (uPeriod > 0.0) q.x = mod(q.x + uScroll, uPeriod);
  return texture2D(uTex, q / uTexRes);
}

// Fringe channel: 5 taps reaching past the split, weighted to fade outward (soft trailing edge).
vec4 soft(vec2 q, vec2 cs) {
  return tex(q + cs * 0.3) * 0.28
       + tex(q + cs * 0.8) * 0.26
       + tex(q + cs * 1.4) * 0.20
       + tex(q + cs * 2.1) * 0.15
       + tex(q + cs * 2.9) * 0.11;
}

const vec2 N = vec2(0.70710678, 0.70710678);   // across the ridge
const vec2 T = vec2(0.70710678, -0.70710678);  // along the ridge, toward upper-right

void main() {
  vec2 p = vUv * uRes;
  vec2 d = p - uMouse;
  float u = dot(d, N) / uWidth;
  float v = dot(d, T) / uLength;
  float env = exp(-v * v) * uAmt;
  float lump = exp(-u * u);
  // Push toward the upper-right: sample from down-left (−T), strongest on the ridge,
  // so the glyphs shear/slide along the ridge instead of bulging outward.
  vec2 off = -T * lump * uAmp * env;
  vec2 cs = T * uChroma * lump * env;
  vec2 q = p + off;
  vec4 g = tex(q);
  vec4 r = soft(q, cs);
  vec4 b = soft(q, -cs);
  // Fringe (where only r or b has coverage) is faded by uChromaOpacity; text body stays solid.
  float a = mix(g.a, max(max(r.a, g.a), b.a), uChromaOpacity);
  // Two-tone split: orange (warm) vs azure (cool). They sum to white, so where both
  // overlap (the letter body) it stays white; only the edges pick up colour.
  vec3 warm = vec3(1.0, uWarmth, 0.0);
  vec3 cool = vec3(0.0, 1.0 - uWarmth, 1.0);
  vec3 rgb = warm * r.a + cool * b.a;
  rgb = min(rgb, vec3(a)); // keep premultiplied rgb ≤ a
  gl_FragColor = vec4(rgb, a) * uTextOpacity;
}`;

/** "lens" variant. */
const FRAG_LENS = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform vec2 uVel;
uniform float uRadius;
uniform float uAmt;
uniform float uTime;
uniform float uBulge;
uniform float uRipple;
uniform float uDisp;
varying vec2 vUv;

vec2 offsetAt(vec2 p) {
  vec2 d = p - uMouse;
  float r = length(d) / uRadius;
  float f = 1.0 - smoothstep(0.0, 1.0, r);
  f *= f;
  vec2 dir = d / max(length(d), 1e-3);
  vec2 off = -d * f * uBulge;                                   // convex glass: magnify
  off += dir * sin(r * 15.0 - uTime * 4.5) * f * uRipple;       // ripple in the glass
  off -= uVel * f * 2.2;                                         // drag with motion
  return off * uAmt;
}

void main() {
  vec2 p = vUv * uRes;
  vec2 off = offsetAt(p);
  vec4 r = texture2D(uTex, (p + off * (1.0 - uDisp)) / uRes);
  vec4 g = texture2D(uTex, (p + off) / uRes);
  vec4 b = texture2D(uTex, (p + off * (1.0 + uDisp)) / uRes);
  float a = max(max(r.a, g.a), b.a);
  gl_FragColor = vec4(r.r, g.g, b.b, a);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/**
 * Large name seen through warping glass. Variants:
 * - wave: one subtle 45° lump (ridge toward the upper-right) that pushes the glyphs
 *   toward the upper-right, trailing the pointer
 *   on a damped spring (momentum, eases in/out, soft speed cap) like a single ripple;
 *   pointer height sets chromatic-aberration strength.
 * - lens: round convex lens following the pointer, with ripple, motion drag and RGB fringe.
 * The real <h1> stays in the DOM (a11y, selection, no-WebGL fallback); once the
 * canvas has drawn, the h1 goes transparent and the canvas shows the warped copy.
 */
export function GlassName({
  text,
  className,
  variant = "wave",
  wave,
  lens,
  marquee,
  inFlow = false,
  as: Tag = "h1",
}: Props) {
  const loopSeconds = marquee?.loopSeconds ?? 0;
  const {
    width,
    length,
    amplitude,
    speedAmplitude,
    stiffness,
    damping,
    maxSpeed,
    chromaMax,
    chromaOpacity,
    textOpacity,
    warmth,
  } = {
    ...DEFAULT_WAVE,
    ...wave,
  };
  const { radius, bulge, ripple, dispersion } = { ...DEFAULT_LENS, ...lens };
  const layerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement & HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const layer = layerRef.current;
    const title = titleRef.current;
    const canvas = canvasRef.current;
    const host = layer?.parentElement;
    if (!layer || !title || !canvas || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const gl = canvas.getContext("webgl", {
      premultipliedAlpha: true,
      alpha: true,
      antialias: false,
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const isLens = variant === "lens" && !loopSeconds;
    const fs = compile(gl, gl.FRAGMENT_SHADER, isLens ? FRAG_LENS : FRAG_WAVE);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes"),
      uMouse = u("uMouse"),
      uAmt = u("uAmt"),
      uAmp = u("uAmp"),
      uChroma = u("uChroma"),
      uVel = u("uVel"),
      uTime = u("uTime"),
      uTexRes = u("uTexRes"),
      uPeriod = u("uPeriod"),
      uScroll = u("uScroll");
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    // Locations missing from the active variant's shader are null → uniform calls are no-ops.
    gl.uniform1f(u("uWidth"), width);
    gl.uniform1f(u("uLength"), length);
    gl.uniform1f(u("uChromaOpacity"), chromaOpacity);
    gl.uniform1f(u("uTextOpacity"), textOpacity);
    gl.uniform1f(u("uWarmth"), warmth);
    gl.uniform1f(u("uRadius"), radius);
    gl.uniform1f(u("uBulge"), bulge);
    gl.uniform1f(u("uRipple"), ripple);
    gl.uniform1f(u("uDisp"), dispersion);
    gl.uniform1i(u("uTex"), 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    const textCanvas = document.createElement("canvas");
    let w = 0,
      h = 0,
      dpr = 1;
    let disposed = false;
    // Marquee: pattern width (CSS px) and slide progress through it (0..1).
    let period = 0;
    let phase = -1; // < 0 until first measured, so the canvas picks up where the DOM is

    /** Rasterise the h1's words at their exact DOM positions into the texture. */
    const rasterise = () => {
      const rect = layer.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      if (!w || !h) return false;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const bw = Math.round(w * dpr),
        bh = Math.round(h * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      // Marquee: the texture holds one pattern (+ a sliver for filtering at the wrap),
      // measured from the first copy, so it doesn't matter where the CSS slide is.
      let originX = rect.left,
        tw = w,
        tdpr = dpr;
      if (loopSeconds) {
        const c0 = title.querySelector("[data-copy='0']")?.getBoundingClientRect();
        const c1 = title.querySelector("[data-copy='1']")?.getBoundingClientRect();
        if (!c0 || !c1 || c1.left <= c0.left) return false;
        period = c1.left - c0.left;
        if (phase < 0) {
          const at = (rect.left - c0.left) / period;
          phase = at - Math.floor(at);
        }
        originX = c0.left;
        tw = period + 2;
        tdpr = Math.min(dpr, maxTex / tw);
      }
      textCanvas.width = Math.round(tw * tdpr);
      textCanvas.height = Math.round(h * tdpr);
      const ctx = textCanvas.getContext("2d");
      if (!ctx) return false;
      ctx.setTransform(tdpr, 0, 0, tdpr, 0, 0);
      ctx.clearRect(0, 0, tw, h);
      const cs = getComputedStyle(title);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.letterSpacing =
        cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      const color = cs.getPropertyValue("--glass-color").trim() || "#fff";
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.textBaseline = "alphabetic";
      for (const word of title.querySelectorAll<HTMLElement>("[data-word]")) {
        const r = word.getBoundingClientRect();
        const x = r.left - originX;
        if (x > tw || x + r.width < 0) continue;
        const t = word.textContent ?? "";
        const m = ctx.measureText(t);
        const asc = m.fontBoundingBoxAscent,
          desc = m.fontBoundingBoxDescent;
        // Inline-block box height = line-height; content area is centred in it (half-leading).
        const baseline = r.top - rect.top + (r.height - (asc + desc)) / 2 + asc;
        if (word.hasAttribute("data-outline")) {
          ctx.lineWidth =
            parseFloat(
              getComputedStyle(word).getPropertyValue("-webkit-text-stroke-width"),
            ) || 1.5;
          ctx.strokeText(t, x, baseline);
        } else ctx.fillText(t, x, baseline);
      }
      for (const sep of title.querySelectorAll<HTMLElement>("[data-sep]")) {
        const r = sep.getBoundingClientRect();
        const x = r.left - originX;
        if (x > tw || x + r.width < 0) continue;
        ctx.fillRect(x, r.top - rect.top, r.width, r.height);
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        textCanvas,
      );
      gl.viewport(0, 0, bw, bh);
      gl.uniform2f(uRes, w, h);
      gl.uniform2f(uTexRes, tw, h);
      gl.uniform1f(uPeriod, loopSeconds ? period : 0);
      return true;
    };

    // Pointer state (CSS px, relative to layer). Smoothed toward target each frame.
    const target = { x: -9999, y: -9999 };
    const pos = { x: -9999, y: -9999 };
    let inside = false;
    let amt = 0;
    let energy = 0; // wave: 0..1 from lump speed
    const lump = { x: -9999, y: -9999 }; // wave: lump centre (spring-follows pointer)
    const lumpVel = { x: 0, y: 0 }; // px/s
    const vel = { x: 0, y: 0 }; // lens: smoothed px/frame
    let needsDraw = true;

    const onMove = (e: PointerEvent) => {
      const r = layer.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      if (!inside) {
        pos.x = lump.x = target.x;
        pos.y = lump.y = target.y;
        lumpVel.x = lumpVel.y = 0;
      }
      inside = true;
    };
    const onLeave = () => {
      inside = false;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onLeave();
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerup", onUp);

    let raf = 0;
    const t0 = performance.now();
    let last = t0;
    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000));
      last = ts;
      const nx = pos.x + (target.x - pos.x) * 0.16;
      const ny = pos.y + (target.y - pos.y) * 0.16;
      // Damped spring → momentum: accelerates toward the pointer, glides, slightly overshoots.
      lumpVel.x += (stiffness * (target.x - lump.x) - damping * lumpVel.x) * dt;
      lumpVel.y += (stiffness * (target.y - lump.y) - damping * lumpVel.y) * dt;
      const v = Math.hypot(lumpVel.x, lumpVel.y);
      if (v > 0) {
        const capped = maxSpeed * Math.tanh(v / maxSpeed); // soft cap
        lumpVel.x *= capped / v;
        lumpVel.y *= capped / v;
      }
      lump.x += lumpVel.x * dt;
      lump.y += lumpVel.y * dt;
      const speed = Math.min(1, Math.hypot(lumpVel.x, lumpVel.y) / maxSpeed);
      energy += (speed - energy) * 0.1;
      vel.x += (Math.max(-40, Math.min(40, nx - pos.x)) - vel.x) * 0.2;
      vel.y += (Math.max(-40, Math.min(40, ny - pos.y)) - vel.y) * 0.2;
      pos.x = nx;
      pos.y = ny;
      amt += ((inside ? 1 : 0) - amt) * 0.07;
      const idle = amt < 0.002;
      if (loopSeconds) {
        phase = (phase + dt / loopSeconds) % 1;
        gl.uniform1f(uScroll, phase * period);
      } else if (idle && !needsDraw) return;
      needsDraw = false;
      const time = (ts - t0) / 1000;
      const yNorm = h ? Math.max(0, Math.min(1, pos.y / h)) : 0;
      const c = isLens ? pos : lump;
      gl.uniform2f(uMouse, c.x, c.y);
      gl.uniform1f(uAmt, idle ? 0 : amt);
      gl.uniform1f(uAmp, amplitude + speedAmplitude * energy);
      gl.uniform1f(uChroma, chromaMax * yNorm);
      gl.uniform2f(uVel, vel.x, vel.y);
      gl.uniform1f(uTime, time);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const ro = new ResizeObserver(() => {
      if (rasterise()) needsDraw = true;
    });

    document.fonts.ready.then(() => {
      if (disposed) return;
      if (!rasterise()) return;
      ro.observe(layer);
      raf = requestAnimationFrame(frame);
      setReady(true);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerup", onUp);
      // Don't loseContext(): StrictMode remounts on the same canvas and would get a dead context.
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [
    text,
    variant,
    radius,
    bulge,
    ripple,
    dispersion,
    width,
    length,
    amplitude,
    speedAmplitude,
    stiffness,
    damping,
    maxSpeed,
    chromaMax,
    chromaOpacity,
    textOpacity,
    warmth,
    loopSeconds,
  ]);

  if (loopSeconds)
    return (
      <div
        ref={layerRef}
        className={`${styles.layer} ${styles.marquee}`}
        data-ready={ready || undefined}
      >
        <div
          ref={titleRef}
          className={`${styles.title} ${className ?? ""}`}
          aria-hidden
        >
          {/* DOM copy: measured for the texture, and the no-WebGL / reduced-motion fallback. */}
          <span
            className={styles.track}
            style={{ animationDuration: `${(loopSeconds * MARQUEE_COPIES) / 2}s` }}
          >
            {Array.from({ length: MARQUEE_COPIES }, (_, k) => (
              <Fragment key={k}>
                <span className={styles.item} data-copy={k}>
                  <span data-word className={styles.word}>
                    {text}
                  </span>
                  <i data-sep className={styles.sep} />
                </span>
                <span className={styles.item}>
                  <span
                    data-word
                    data-outline
                    className={`${styles.word} ${styles.outline}`}
                  >
                    {text}
                  </span>
                  <i data-sep className={styles.sep} />
                </span>
              </Fragment>
            ))}
          </span>
        </div>
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden />
      </div>
    );

  const words = text.split(" ");
  return (
    <div
      ref={layerRef}
      className={`${styles.layer} ${inFlow ? styles.flow : ""}`}
      data-ready={ready || undefined}
    >
      <Tag ref={titleRef} className={`${styles.title} ${className ?? ""}`}>
        {words.map((word, i) => (
          <span key={i}>
            <span data-word className={styles.word}>
              {word}
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </Tag>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden />
    </div>
  );
}
