import { HOME } from "./home";
import { SITE } from "./site";

/** Projects page copy + layout. */

export interface MarqueeRow {
  letter: string;
  dir: 1 | -1;
  speed: number;
}

export interface ProjectCard {
  id: string;
  title: string;
  ref: string;
  aspect: string;
  top: number;
  side: "left" | "right";
  offset: string;
  width: string;
  rotate: number;
  shadow: string;
  src?: string;
  alt?: string;
  /** Links the card to its write-up, content/projects/<slug>.md. */
  slug?: string;
}

/** WORKSOFART, each letter a marquee row alternating direction. */
const WORD = "WORKSOFART";
const SPEEDS = [26, 33, 40, 47];

export const PROJECTS = {
  placeholder: "drop a project screen",
  /** Current page (src/app/projects). Marquee/rotation/layout fields below are only used by the archived version. */
  page: {
    title: "PROJECTS",
    marquee: "WORKS OF ART",
    /** Seconds for the marquee to slide one [solid · outlined] pattern. */
    marqueeLoop: 40,
    /** Same liquid-glass look as the home page name. */
    glass: HOME.glass,
    /**
     * The two card columns, left then right. They start level; `drift` is how many px each
     * has shifted by the end. Negative = faster than the page, positive = slower.
     */
    columns: [
      { drift: 180 },
      { drift: -300 },
    ],
    /** Fixed photo behind the page; everything scrolls over it. */
    background: {
      src: "/images/nikko-bridge.jpeg",
      alt: "",
      position: "50% 85%",
      /** Darkening for readable text, 0–1 (bright water → fairly high). */
      scrim: 0.32,
    },
  },
  /** Write-up pages (/projects/<slug>); the text itself is in content/projects/. */
  writeUp: {
    /** Read out by screen readers only. */
    outlineLabel: "In this project",
    backToIndex: "← ALL PROJECTS",
    /** Framing and darkening when a write-up has its own `cover`. */
    cover: { position: "50% 50%", scrim: 0.1 },
  },
  /** Number of times the WORD block repeats vertically. */
  wordRepeats: 2,
  /** Letters per copy (each track renders 2 copies). 24 × ~0.55em × 220px ≈ 2900px, wide enough for 2560px screens. */
  lettersPerRow: 24,
  rotations: [-2, 1.5, -1, 2, -1.5, 1],
  rows: WORD.split("").map((letter, i): MarqueeRow => ({
    letter,
    dir: i % 2 === 0 ? -1 : 1,
    speed: SPEEDS[i % SPEEDS.length],
  })),
  cards: [
    {
      id: "pr06",
      title: "STATISTICAL SHORT SELLING — HEDGE FUND",
      ref: "#SHRP-0022/34",
      aspect: "16 / 10",
      top: 3040,
      side: "right",
      offset: "6%",
      width: "min(42vw, 660px)",
      rotate: -0.9,
      shadow: "-12px 17px 28px rgba(0,0,0,0.85)",
      src: "/images/projects/statistical-short-selling.svg",
      alt: "Line chart of cumulative return, September 21 to December 2, 2026: Sharpe Shooters up 1.31%, the S&P 500 fund IVV down 2.97%",
      slug: "statistical-short-selling",
    },
    {
      id: "pr01",
      title: "FRIEND.EXE — VIDEO GAME",
      ref: "#WFLL-0015/34",
      aspect: "16 / 10",
      top: 90,
      side: "left",
      offset: "4%",
      width: "min(46vw, 700px)",
      rotate: -1.2,
      shadow: "14px 18px 30px rgba(0,0,0,0.85)",
      src: "/images/projects/friend-exe-cover.png",
      alt: "Title screen of friend.exe: a smiling 90s computer in a dark basement bedroom",
      slug: "friend-exe",
    },
    {
      id: "pr02",
      title: "ATLAS — DESIGN SYSTEM",
      ref: "#SWON-0016/34",
      aspect: "16 / 10",
      top: 640,
      side: "right",
      offset: "5%",
      width: "min(40vw, 620px)",
      rotate: 0.9,
      shadow: "-12px 17px 28px rgba(0,0,0,0.85)",
    },
    {
      id: "pr03",
      title: "PANTOUFLE HÔTEL",
      ref: "#M2MY-0011/34",
      aspect: "16 / 10",
      top: 1240,
      side: "left",
      offset: "8%",
      width: "min(42vw, 660px)",
      rotate: 1.6,
      shadow: "12px 17px 28px rgba(0,0,0,0.85)",
    },
    {
      id: "pr04",
      title: "FIELD NOTES — APP",
      ref: "#GUART-0021/34",
      aspect: "4 / 3",
      top: 1880,
      side: "right",
      offset: "7%",
      width: "min(34vw, 520px)",
      rotate: -1.8,
      shadow: "-11px 16px 26px rgba(0,0,0,0.85)",
    },
    {
      id: "pr05",
      title: "SLOW TRANSIT — IDENTITY",
      ref: "#TRNS-0009/34",
      aspect: "16 / 10",
      top: 2420,
      side: "left",
      offset: "12%",
      width: "min(38vw, 580px)",
      rotate: 0.6,
      shadow: "11px 16px 26px rgba(0,0,0,0.85)",
    },
  ] as ProjectCard[],
  footer: {
    note: "SIX OF THIRTY-FOUR — FULL INDEX ON REQUEST",
    email: SITE.email,
    emailHref: SITE.emailHref,
  },
} as const;
