import Link from "next/link";
import { BodyTheme } from "@/components/BodyTheme";
import { Header } from "@/components/Header/Header";
import { BLOG } from "@/constants/blog";
import { ROUTES } from "@/constants/site";
import styles from "../blog.module.css";

export default function PostNotFound() {
  return (
    <div className={styles.page} data-theme="light">
      <BodyTheme theme="light" />
      <Header active="blog" layout="wide" size="lg" />
      <section className={styles.postHead}>
        <h1 className={styles.postTitle}>{BLOG.post.notFoundTitle}</h1>
        <p className={styles.postDek}>{BLOG.post.notFoundBody}</p>
      </section>
      <footer className={styles.footer}>
        <span>{BLOG.footer.copyright}</span>
        <Link href={ROUTES.blog} className={styles.back}>{BLOG.post.backToIndex}</Link>
      </footer>
    </div>
  );
}
