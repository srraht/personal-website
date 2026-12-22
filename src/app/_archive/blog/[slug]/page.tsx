import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BodyTheme } from "@/components/BodyTheme";
import { Header } from "@/components/Header/Header";
import { PostOutline } from "@/components/PostOutline/PostOutline";
import { BLOG } from "@/constants/blog";
import { ROUTES } from "@/constants/site";
import { getPost } from "@/lib/content";
import { formatPostDate } from "@/lib/dates";
import { renderMarkdown } from "@/lib/markdown";
import styles from "../blog.module.css";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  return post ? { title: post.title, description: post.dek } : { title: BLOG.post.notFoundTitle };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { html, headings } = renderMarkdown(post.body);

  return (
    <div className={styles.page} data-theme="light">
      <BodyTheme theme="light" />
      <Header active="blog" layout="wide" size="lg" />

      <article className={styles.postLayout}>
        <header className={styles.postHead}>
          <div className={styles.postMeta}>
            <span>{formatPostDate(post.date)}</span>
            <span className={styles.topic}>{post.topic}</span>
          </div>
          <h1 className={styles.postTitle}>{post.title}</h1>
          {post.dek && <p className={styles.postDek}>{post.dek}</p>}
        </header>

        <PostOutline headings={headings} label={BLOG.post.outlineLabel} className={styles.rail} />
        {/* Post bodies are authored by the site owner (/content), so raw HTML from our own renderer is fine here. */}
        <div className={styles.postBody} dangerouslySetInnerHTML={{ __html: html }} />
      </article>

      <footer className={styles.footer}>
        <span>{BLOG.footer.copyright}</span>
        <Link href={ROUTES.blog} className={styles.back}>{BLOG.post.backToIndex}</Link>
      </footer>
    </div>
  );
}
