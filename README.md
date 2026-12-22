# Sarah Tran — personal site

Next.js 16 (App Router, TypeScript) implementation of the Claude Design project.

## Run

```bash
npm install
npm run dev       # http://localhost:3000
```

`npm run build && npm start` for production. `npm run typecheck`, `npm run lint`.

## Layout

| Path | What |
| --- | --- |
| `src/constants/` | **All static text** — `site.ts` (name, nav, socials, email), one file per page (`home.ts`, `blog.ts`, `gallery.ts`, `projects.ts`). Edit copy here, not in components. |
| `content/` | **Long-form writing as Markdown**: `blog/` and `projects/`, one file per page. How to add one: [content/README.md](content/README.md). |
| `src/app/` | Routes: `/`, `/gallery`, `/blog`, `/projects`. The two `[slug]` folders turn the files in `content/` into pages. |
| `src/lib/` | `content.ts` reads `content/`, `markdown.ts` renders it. |
| `src/components/` | `Article` (layout shared by blog posts and project write-ups), `Header`, `HomeNav`, `LogoMark`, `ImageSlot`, and the interactive canvases: `GlassName` (home, WebGL glass-warp name), `PixelHero` (unused), `GalleryWorld` (gallery), `Marquee` (projects). |
| `public/images/` | `fuji.jpeg` (home cover), `portrait.jpeg` (gallery #07, blog post), `portrait-2.jpeg`, `asahidake.jpeg`, `lake_okubetsu.jpeg`. |

## Images

Gallery cards and project cards render a labelled placeholder until given a `src` in `src/constants/gallery.ts` / `projects.ts` (drop files in `public/images/`).
