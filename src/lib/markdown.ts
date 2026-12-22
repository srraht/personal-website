import { Marked, type Tokens } from "marked";

export interface Heading {
  id: string;
  text: string;
  /** 2 = ##, 3 = ### */
  level: 2 | 3;
}

export interface RenderedPost {
  html: string;
  headings: Heading[];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Render a post body (Markdown) to HTML and collect its outline.
 *
 * Conventions:
 *  - `##` / `###` headings get stable ids and feed the outline (# is reserved for the post title).
 *  - `![caption](/images/blog/slug/photo.jpg)` → <figure> with <figcaption>, sized to the text column.
 */
export function renderMarkdown(src: string): RenderedPost {
  const headings: Heading[] = [];
  const seen = new Map<string, number>();

  const marked = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens);
        const text = tokens.map((t) => ("text" in t ? t.text : "")).join("").trim();
        // Clamp to h2/h3 (h1 is the post title, deeper levels collapse to h3)
        const level: 2 | 3 = depth <= 2 ? 2 : 3;
        let id = slugify(text) || "section";
        const n = seen.get(id) ?? 0;
        seen.set(id, n + 1);
        if (n > 0) id = `${id}-${n + 1}`;
        headings.push({ id, text, level });
        return `<h${level} id="${id}">${inner}</h${level}>\n`;
      },
      image({ href, text }: Tokens.Image) {
        const cap = text ? `<figcaption>${escapeAttr(text)}</figcaption>` : "";
        return `<figure><img src="${escapeAttr(href)}" alt="${escapeAttr(text)}" loading="lazy" />${cap}</figure>`;
      },
      paragraph({ tokens }: Tokens.Paragraph) {
        // A paragraph that is only an image → emit the <figure> bare (no <p> wrapper).
        if (tokens.length === 1 && tokens[0].type === "image") return this.parser.parseInline(tokens) + "\n";
        return `<p>${this.parser.parseInline(tokens)}</p>\n`;
      },
    },
  });

  const html = marked.parse(src, { async: false }) as string;
  return { html, headings };
}
