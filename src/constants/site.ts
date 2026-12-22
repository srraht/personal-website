/** Site-wide static text & links. */

export const ROUTES = {
  home: "/",
  gallery: "/gallery",
  projects: "/projects",
  blog: "/blog",
} as const;

export type RouteKey = keyof typeof ROUTES;

export const SITE = {
  name: "SARAH TRAN",
  title: "Sarah Tran",
  description:
    "Sarah Tran — designer and photographer. Interfaces, pictures, and the places where both happen at once.",
  email: "you@yourname.com",
  emailHref: "#",
  copyright: "© 2026",
} as const;

export interface NavItem {
  key: RouteKey;
  label: string;
  href: string;
}

export const NAV_ITEMS: Record<RouteKey, NavItem> = {
  home: { key: "home", label: "HOME", href: ROUTES.home },
  gallery: { key: "gallery", label: "GALLERY", href: ROUTES.gallery },
  projects: { key: "projects", label: "PROJECTS", href: ROUTES.projects },
  blog: { key: "blog", label: "BLOG", href: ROUTES.blog },
};

/** Two-row nav layouts used by the header. */
export const NAV_ROWS = {
  /** HOME · GALLERY · PROJECTS / BLOG — home & blog pages */
  wide: [
    [NAV_ITEMS.home, NAV_ITEMS.gallery, NAV_ITEMS.projects],
    [NAV_ITEMS.blog],
  ],
  /** HOME · GALLERY / PROJECTS · BLOG — gallery, projects */
  compact: [
    [NAV_ITEMS.home, NAV_ITEMS.gallery],
    [NAV_ITEMS.projects, NAV_ITEMS.blog],
  ],
} as const;

export interface SocialLink {
  label: string;
  href: string;
}

export const SOCIALS = {
  instagram: { label: "Instagram", href: "#" },
  arena: { label: "Are.na", href: "#" },
  github: { label: "GitHub", href: "#" },
  linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/sarah-m-tran/" },
  readcv: { label: "Read.cv", href: "#" },
} as const satisfies Record<string, SocialLink>;

/**
 * 4×3 logo mark: 1 = ink, 2 = red, 0 = empty. Read left→right, top→bottom.
 */
export const LOGO_MARK: ReadonlyArray<0 | 1 | 2> = [
  1, 0, 1, 0,
  0, 2, 0, 1,
  1, 0, 1, 0,
];
