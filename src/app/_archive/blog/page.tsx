import type { Metadata } from "next";
import Link from "next/link";
import { BodyTheme } from "@/components/BodyTheme";
import { Header } from "@/components/Header/Header";
import { BLOG } from "@/constants/blog";
import { NAV_ITEMS, ROUTES } from "@/constants/site";
import { listPosts } from "@/lib/content";
import { formatPostDate } from "@/lib/dates";
import styles from "./blog.module.css";

export const metadata: Metadata = { title: NAV_ITEMS.blog.label };

export default function BlogPage() {
  const posts = listPosts();
  return (
    <div className={styles.page} data-theme="light">
      <BodyTheme theme="light" />
      <Header active="blog" layout="wide" size="lg" />

      <section className={styles.head}>
        <h1 className={styles.h1}>{BLOG.heading}</h1>
        <p className={styles.intro}>{BLOG.intro}</p>
      </section>

      <section>
        <div className={styles.cols}>
          <span>{BLOG.columns.date}</span>
          <span>{BLOG.columns.title}</span>
          <span className={styles.right}>{BLOG.columns.topic}</span>
        </div>
        {posts.length === 0 && <div className={styles.empty}>{BLOG.empty}</div>}
        {posts.map((post) => (
          <Link key={post.slug} href={`${ROUTES.blog}/${post.slug}`} className={styles.row}>
            <span className={styles.date}>{formatPostDate(post.date)}</span>
            <span className={styles.titleWrap}>
              <span className={styles.title}>{post.title}</span>
              <span className={styles.dek}>{post.dek}</span>
            </span>
            <span className={styles.topic}>{post.topic}</span>
          </Link>
        ))}
      </section>

      <section className={styles.subscribe}>
        <div className={styles.subInner}>
          <span className={styles.subLabel}>{BLOG.subscribe.heading}</span>
          <a href={BLOG.subscribe.href} className={styles.subLink}>{BLOG.subscribe.label}</a>
        </div>
        <div className={styles.bits} aria-hidden>
          <i /><i /><i /><i /><i /><i />
        </div>
      </section>

      <footer className={styles.footer}>
        <span>{BLOG.footer.copyright}</span>
        <Link href={ROUTES.home}>{BLOG.footer.backHome}</Link>
      </footer>
    </div>
  );
}
