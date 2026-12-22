import { HOME } from "./home";
import { SITE } from "./site";

/** Blog index + post page copy (the posts themselves are in content/blog/). */
export const BLOG = {
  heading: "BLOG",
  /** Title drawn in the same liquid glass as the home page name. */
  glass: HOME.glass,
  /** Fixed photo behind the index page; everything scrolls over it. */
  background: {
    src: "/images/turtle.jpeg",
    alt: "",
    position: "50% 50%",
    /** Darkening for readable text, 0–1 (already a dark photo → low). */
    scrim: 0.15,
  },
  intro:
    "Notes on design work, cameras, and the places in between. Roughly monthly, occasionally shorter.",
  /** Index column heads (topic is only shown on the archived page). */
  columns: { date: "DATE", title: "TITLE", topic: "TOPIC" },
  empty: "Nothing here yet.",
  subscribe: {
    heading: "GET NEW POSTS",
    label: "subscribe by email",
    href: "#",
  },
  footer: {
    copyright: SITE.copyright,
    backHome: "BACK TO HOME",
  },
  post: {
    backToIndex: "← ALL WRITING",
    outlineLabel: "IN THIS POST",
    notFoundTitle: "NOT FOUND",
    notFoundBody: "That post doesn't exist, or hasn't been written yet.",
    /**
     * Posts with a cover photo (set in the post's file): how it's framed
     * and darkened (see PhotoBackdrop).
     */
    cover: { position: "50% 50%", scrim: 0.22 },
  },
} as const;
