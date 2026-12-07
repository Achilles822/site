import type { Metadata } from "next"
import { PostListSection, type HomePostItem } from "@/components/post-list-section"
import { ProductShowcase } from "@/components/product-showcase"
import { postsDir, publicDir } from "@/lib/paths"
import { formatPostDate, listPosts, resolveCover } from "@/lib/posts"
import { products } from "@/lib/products"
import { buildHomeStructuredData, siteDescription } from "@/lib/seo"
import { siteName } from "@/lib/site"

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteName,
    description: siteDescription,
    url: "/",
  },
}

const structuredData = buildHomeStructuredData()

export default function HomePage() {
  const postItems: HomePostItem[] = listPosts(postsDir).map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    cover: post.cover,
    coverState: resolveCover(post.cover, publicDir),
    pinned: post.pinned,
    dateZh: formatPostDate(post.date, "zh"),
    dateEn: formatPostDate(post.date, "en"),
  }))

  return (
    <main className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ProductShowcase products={products} />
      <PostListSection items={postItems} />
    </main>
  )
}
