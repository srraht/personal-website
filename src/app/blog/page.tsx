import type { Metadata } from "next";
import Link from "next/link";
import { BodyTheme } from "@/components/BodyTheme";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { PhotoBackdrop } from "@/components/PhotoBackdrop/PhotoBackdrop";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { BLOG } from "@/constants/blog";
import { NAV_ITEMS, ROUTES } from "@/constants/site";
import { listPosts } from "@/lib/content";
import { formatPostDate } from "@/lib/dates";
import styles from "./blog.module.css";

export const metadata: Metadata = { title: NAV_ITEMS.blog.label };

export default function BlogPage() {
  const posts = listPosts();
  return (
    <main className={`${styles.page} ${styles.photoPage}`} data-theme="dark">
      <BodyTheme theme="dark" />
      <PhotoBackdrop {...BLOG.background} />
      <SiteNav tone="light" active="blog" />
      <PageHeader
        title={BLOG.heading}
        intro={BLOG.intro}
        glass={BLOG.glass}
      />

      <section className={styles.list}>
        <div className={styles.cols}>
          <span>{BLOG.columns.date}</span>
          <span>{BLOG.columns.title}</span>
        </div>
        {posts.length === 0 && <div className={styles.empty}>{BLOG.empty}</div>}
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`${ROUTES.blog}/${post.slug}`}
            className={styles.row}
          >
            <span className={styles.date}>{formatPostDate(post.date)}</span>
            <span className={styles.titleWrap}>
              <span className={styles.title}>{post.title}</span>
              <span className={styles.dek}>{post.dek}</span>
            </span>
          </Link>
        ))}
      </section>

      <SiteFooter />
    </main>
  );
}
