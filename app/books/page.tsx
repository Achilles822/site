import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CoverFrame } from "@/components/cover-frame"
import { getCurrentUser } from "@/lib/auth"
import { listUserBookSlugs } from "@/lib/book-entitlements"
import { formatBookPrice, formatBookStatus, isBookFree, listBooks } from "@/lib/books"
import { isBooksEnabled } from "@/lib/features"
import { getMessages } from "@/lib/i18n"
import { getServerLocale } from "@/lib/i18n-server"
import { booksDir, publicDir } from "@/lib/paths"
import { resolveCover } from "@/lib/posts"
import { siteName, withBase } from "@/lib/site"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "书籍",
  description: "EmptySet Software 多章节体系化技术书籍与专栏，支持免费试看与完整解锁。",
  alternates: {
    canonical: "/books/",
  },
  openGraph: {
    title: `书籍 · ${siteName}`,
    description: "EmptySet Software 多章节体系化技术书籍与专栏，支持免费试看与完整解锁。",
    url: "/books/",
  },
}

export default async function BooksPage() {
  if (!isBooksEnabled()) notFound()
  const locale = await getServerLocale()
  const t = getMessages(locale).books
  const isEn = locale === "en"
  const books = listBooks(booksDir)
  const user = await getCurrentUser()
  const ownedSlugs = user ? await listUserBookSlugs(user.id) : new Set<string>()

  return (
    <main className="page">
      <section className="books-section" aria-labelledby="books-heading">
        <div className="section-head">
          <h1 id="books-heading" className="section-title serif">
            <span className="section-title-mark">{t.heading}</span>
          </h1>
        </div>

        {books.length === 0 ? (
          <p className="empty-posts">{t.empty}</p>
        ) : (
          <ul className="book-grid">
            {books.map((book) => {
              const cover = resolveCover(book.cover, publicDir)
              const freeCount = book.chapters.filter((ch) => ch.access === "free").length
              const owned = isBookFree(book) || ownedSlugs.has(book.slug)
              const title = isEn && book.titleEn ? book.titleEn : book.title
              const subtitle = isEn && book.subtitleEn ? book.subtitleEn : book.subtitle
              const description = isEn && book.descriptionEn ? book.descriptionEn : book.description
              return (
                <li key={book.slug} className="book-card-item">
                  <a className="book-card" href={withBase(`/books/${book.slug}/`)}>
                    <CoverFrame state={cover} src={book.cover} />
                    <div className="book-card-meta">
                      <span>{formatBookStatus(book.status, locale)}</span>
                      <span>{t.chaptersMeta(book.chapters.length, freeCount)}</span>
                      <span className="book-price-tag">
                        {owned && !isBookFree(book)
                          ? t.purchased
                          : formatBookPrice(book.pricing, locale)}
                      </span>
                    </div>
                    <h2 className="book-card-title serif">{title}</h2>
                    {subtitle ? <p className="book-card-sub">{subtitle}</p> : null}
                    <p className="book-card-desc">{description}</p>
                  </a>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </main>
  )
}
