# Content

Long-form writing, one Markdown file each. The file name is the URL.

| Folder | URL |
| --- | --- |
| `blog/<slug>.md` | `/blog/<slug>` |
| `projects/<slug>.md` | `/projects/<slug>` |

Each file starts with its details between `---` lines, one `key: value` per line:

```
---
title: Never Let Me Go
date: 2026-05-24
dek: One-line summary, shown in the blog list and to search engines.
topic: BOOKS
cover: /images/sunset-sd.jpeg
---
```

- **Blog:** `title`, `date` and `dek` are required. `topic` and `cover` are optional; a `cover` photo gives the post a full-screen hero.
- **Projects:** `title`, `subtitle` (the line under the title) and `dek` are required. To link a card on `/projects` to the write-up, set the card's `slug` in `src/constants/projects.ts`.
  - `cover` (optional): photo behind the page. Without it, the projects page photo is used.
  - `game`, `gamePage`, `gameCover` (optional, all three together): a playable itch.io game under the text. `game` is the address inside itch.io's embed code. Uploading a new build as a new file changes it.
- `draft: true` hides either one.

## Body

| Syntax | Result |
| --- | --- |
| `## Section` | section heading, listed in the side outline |
| `### Sub-section` | smaller heading |
| `![Caption](/images/blog/<slug>/photo.jpg)` | figure with caption |
| `**bold**`, `*em*`, `[link](…)`, `> quote`, lists, tables, code | as usual |

Don't use `#`: the title already is the page's main heading. Photos go in `public/images/`.
