import type { MetadataRoute } from "next"
import { listBooks } from "@/lib/books"
import { isBooksEnabled } from "@/lib/features"
import { booksDir, postsDir } from "@/lib/paths"
import { listPosts } from "@/lib/posts"
import { absoluteUrl, getSiteUrl } from "@/lib/seo"

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl()
  const booksEnabled = isBooksEnabled()
  const books = booksEnabled ? listBooks(booksDir) : []
  const posts = listPosts(postsDir)

  const latestContentDate = [
    ...books.map((book) => book.publishedAt),
    ...posts.map((post) => post.date),
  ]
    .sort()
    .at(-1)

  const defaultLastModified = latestContentDate ? new Date(`${latestContentDate}T00:00:00Z`) : new Date()

  const entries: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/", siteUrl),
      lastModified: defaultLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...(booksEnabled
      ? [
          {
            url: absoluteUrl("/books/", siteUrl),
            lastModified: defaultLastModified,
            changeFrequency: "weekly" as const,
            priority: 0.9,
          },
        ]
      : []),
    {
      url: absoluteUrl("/about/", siteUrl),
      lastModified: defaultLastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ]

  for (const book of books) {
    const bookDate = new Date(`${book.publishedAt}T00:00:00Z`)
    entries.push({
      url: absoluteUrl(`/books/${book.slug}/`, siteUrl),
      lastModified: bookDate,
      changeFrequency: "weekly",
      priority: 0.85,
    })

    for (const chapter of book.chapters) {
      entries.push({
        url: absoluteUrl(`/books/${book.slug}/${chapter.slug}/`, siteUrl),
        lastModified: bookDate,
        changeFrequency: "monthly",
        priority: chapter.access === "free" ? 0.75 : 0.6,
      })
    }
  }

  for (const post of posts) {
    entries.push({
      url: absoluteUrl(`/posts/${post.slug}/`, siteUrl),
      lastModified: new Date(`${post.date}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.7,
    })
  }

  return entries
}
