import fs from "node:fs";
import path from "node:path";

/**
 * Reads the Markdown files in /content (see content/README.md).
 * Pages using this are built ahead of time, so files are read at build, not per visit.
 */
const CONTENT_DIR = path.join(process.cwd(), "content");

interface Entry {
  /** File name without .md; also the URL. */
  slug: string;
  title: string;
  /** One-line summary. */
  dek: string;
  /** Markdown (see src/lib/markdown.ts). */
  body: string;
}

export interface Post extends Entry {
  /** ISO yyyy-mm-dd */
  date: string;
  topic: string;
  /** /public image shown fixed behind the post ("" = plain paper page). */
  cover: string;
}

export interface Project extends Entry {
  /** Line under the title in the hero. */
  subtitle: string;
  /** /public image behind the page ("" = the projects page photo). */
  cover: string;
  /** Playable game shown under the text. */
  game?: { src: string; page: string; cover: string };
}

interface RawFile {
  slug: string;
  fields: Record<string, string>;
  body: string;
}

function parse(folder: string, file: string): RawFile {
  const src = fs
    .readFileSync(path.join(CONTENT_DIR, folder, file), "utf8")
    .replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(src);
  if (!match)
    throw new Error(`content/${folder}/${file}: missing the --- block at the top`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) fields[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { slug: file.replace(/\.md$/, ""), fields, body: match[2].trim() };
}

function readFolder(folder: string, required: string[]): RawFile[] {
  return fs
    .readdirSync(path.join(CONTENT_DIR, folder))
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(folder, f))
    .filter(({ fields }) => fields.draft !== "true")
    .map((raw) => {
      const missing = required.filter((k) => !raw.fields[k]);
      if (missing.length > 0)
        throw new Error(`content/${folder}/${raw.slug}.md: missing ${missing.join(", ")}`);
      return raw;
    });
}

/** Newest first. */
export function listPosts(): Post[] {
  return readFolder("blog", ["title", "date", "dek"])
    .map(({ slug, fields, body }) => ({
      slug,
      title: fields.title,
      date: fields.date,
      dek: fields.dek,
      topic: fields.topic ?? "",
      cover: fields.cover ?? "",
      body,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return listPosts().find((p) => p.slug === slug);
}

export function listProjects(): Project[] {
  return readFolder("projects", ["title", "subtitle", "dek"]).map(({ slug, fields, body }) => {
    if (fields.game && !(fields.gamePage && fields.gameCover))
      throw new Error(`content/projects/${slug}.md: game needs gamePage and gameCover`);
    return {
      slug,
      title: fields.title,
      subtitle: fields.subtitle,
      dek: fields.dek,
      cover: fields.cover ?? "",
      game: fields.game
        ? { src: fields.game, page: fields.gamePage, cover: fields.gameCover }
        : undefined,
      body,
    };
  });
}

export function getProject(slug: string): Project | undefined {
  return listProjects().find((p) => p.slug === slug);
}
