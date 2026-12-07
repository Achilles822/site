import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArticleView } from "@/components/article-view"
import { postsDir, publicDir } from "@/lib/paths"
import { listPosts, readPost, resolveCover } from "@/lib/posts"
import { absoluteUrl, getSiteUrl } from "@/lib/seo"
import { siteName } from "@/lib/site"

export function generateStaticParams() {
  return listPosts(postsDir).map((post) => ({ slug: post.slug }))
}

export const dynamicParams = false

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = readPost(postsDir, slug)
  if (!post) return {}
  const canonical = `/posts/${post.slug}/`
  const description = post.description || `${post.title} · ${siteName}`
  const coverState = resolveCover(post.cover, publicDir)
  return {
    title: post.title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: `${post.title} · ${siteName}`,
      description,
      publishedTime: `${post.date}T00:00:00Z`,
      ...(coverState === "ready" && post.cover ? { images: [post.cover] } : {}),
    },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = readPost(postsDir, slug)
  if (!post) notFound()
  const cover = resolveCover(post.cover, publicDir)
  const siteUrl = getSiteUrl()
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description || post.title,
    datePublished: post.date,
    inLanguage: "zh-CN",
    mainEntityOfPage: absoluteUrl(`/posts/${post.slug}/`, siteUrl),
    author: { "@type": "Organization", name: siteName, url: absoluteUrl("/", siteUrl) },
    publisher: { "@type": "Organization", name: siteName, url: absoluteUrl("/", siteUrl) },
    ...(cover === "ready" && post.cover ? { image: absoluteUrl(post.cover, siteUrl) } : {}),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <ArticleView post={post} cover={cover} />
    </>
  )
}
