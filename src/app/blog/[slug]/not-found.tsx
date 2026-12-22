import { BodyTheme } from "@/components/BodyTheme";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { BLOG } from "@/constants/blog";
import { ROUTES } from "@/constants/site";
import styles from "@/components/Article/Article.module.css";

export default function PostNotFound() {
  return (
    <main className={styles.page} data-theme="light">
      <BodyTheme theme="light" />
      <SiteNav active="blog" />
      <section className={styles.postHead}>
        <h1 className={styles.postTitle}>{BLOG.post.notFoundTitle}</h1>
        <p className={styles.postDek}>{BLOG.post.notFoundBody}</p>
      </section>
      <SiteFooter back={{ href: ROUTES.blog, label: BLOG.post.backToIndex }} />
    </main>
  );
}
