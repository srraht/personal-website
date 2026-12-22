import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article/Article";
import { BLOG } from "@/constants/blog";
import { ROUTES } from "@/constants/site";
import { getPost, listPosts } from "@/lib/content";
import { formatPostDate, formatPostDateLong } from "@/lib/dates";

/** Posts live in content/blog/<slug>.md. */
interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return listPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post
    ? { title: post.title, description: post.dek }
    : { title: BLOG.post.notFoundTitle };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <Article
      title={post.title}
      subtitle={formatPostDateLong(post.date)}
      meta={[formatPostDate(post.date), post.topic].filter(Boolean)}
      body={post.body}
      background={
        post.cover ? { src: post.cover, alt: "", ...BLOG.post.cover } : undefined
      }
      active="blog"
      outline={{ label: BLOG.post.outlineLabel }}
      back={{ href: ROUTES.blog, label: BLOG.post.backToIndex }}
    />
  );
}
