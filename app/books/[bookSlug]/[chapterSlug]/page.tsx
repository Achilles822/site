import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BookCheckoutButton } from "@/components/book-checkout-button"
import { getCurrentUser } from "@/lib/auth"
import { hasBookEntitlement } from "@/lib/book-entitlements"
import { formatBookPrice, isBookFree, readBook, readChapter } from "@/lib/books"
import { getMessages } from "@/lib/i18n"
import { isBooksEnabled } from "@/lib/features"
import { getServerLocale } from "@/lib/i18n-server"
import { MarkdownBody } from "@/lib/markdown"
import { booksDir } from "@/lib/paths"
import { siteName, withBase } from "@/lib/site"
import { syncCheckoutSessionIfPaid } from "@/lib/stripe"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bookSlug: string; chapterSlug: string }>
}): Promise<Metadata> {
  if (!isBooksEnabled()) return {}
  const { bookSlug, chapterSlug } = await params
  const book = readBook(booksDir, bookSlug)
  const chapter = readChapter(booksDir, bookSlug, chapterSlug)
  if (!book || !chapter) {
    return { title: "找不到这一章" }
  }
  const canonical = `/books/${book.slug}/${chapter.slug}/`
  const description = chapter.summary || book.description
  return {
    title: `${chapter.title} · ${book.title}`,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: `${chapter.title} · ${book.title} · ${siteName}`,
      description,
    },
  }
}

export default async function ChapterReaderPage({
  params,
  searchParams,
}: {
  params: Promise<{ bookSlug: string; chapterSlug: string }>
  searchParams: Promise<{ checkout?: string; session_id?: string }>
}) {
  if (!isBooksEnabled()) notFound()
  const { bookSlug, chapterSlug } = await params
  const query = await searchParams
  const book = readBook(booksDir, bookSlug)
  const chapter = readChapter(booksDir, bookSlug, chapterSlug)
  if (!book || !chapter) notFound()

  const locale = await getServerLocale()
  const t = getMessages(locale).books
  const isEn = locale === "en"
  const bookTitle = isEn && book.titleEn ? book.titleEn : book.title

  const user = await getCurrentUser()
  const bookFree = isBookFree(book)
  let hasBookAccess = bookFree

  if (!hasBookAccess && user) {
    if (query.checkout === "success" && query.session_id) {
      await syncCheckoutSessionIfPaid(query.session_id, user.id, book.slug)
    }
    hasBookAccess = await hasBookEntitlement(user.id, book.slug)
  }

  const canReadChapter = chapter.access === "free" || hasBookAccess
  const currentIndex = book.chapters.findIndex((item) => item.slug === chapter.slug)
  const prevChapter = currentIndex > 0 ? book.chapters[currentIndex - 1] : null
  const nextChapter =
    currentIndex >= 0 && currentIndex < book.chapters.length - 1
      ? book.chapters[currentIndex + 1]
      : null

  return (
    <main className="page">
      <nav className="book-breadcrumb" aria-label={t.breadcrumbAria}>
        <a href={withBase("/books/")}>{t.heading}</a>
        <span aria-hidden="true"> / </span>
        <a href={withBase(`/books/${book.slug}/`)}>{bookTitle}</a>
      </nav>

      <div className="reader-layout">
        <aside className="reader-sidebar" aria-label={t.chapterListAria}>
          <a className="reader-book-title serif" href={withBase(`/books/${book.slug}/`)}>
            {bookTitle}
          </a>
          <ol className="reader-toc">
            {book.chapters.map((item) => {
              const isCurrent = item.slug === chapter.slug
              const itemUnlocked = item.access === "free" || hasBookAccess
              return (
                <li key={item.slug}>
                  <a
                    className={
                      isCurrent ? "reader-toc-link reader-toc-link-active" : "reader-toc-link"
                    }
                    href={withBase(`/books/${book.slug}/${item.slug}/`)}
                  >
                    <span>{item.title}</span>
                    <span className="reader-toc-tag">
                      {item.access === "free" ? t.badgeFree : itemUnlocked ? "" : t.badgePaid}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </aside>

        <article className="reader-main">
          {chapter.part ? <p className="reader-part">{chapter.part}</p> : null}
          <h1 className="article-title serif">{chapter.title}</h1>

          {canReadChapter ? (
            <div className="article-body">
              <MarkdownBody source={chapter.body} />
            </div>
          ) : (
            <div className="paywall-card">
              <p className="paywall-eyebrow">{t.paywallEyebrow}</p>
              <h2 className="paywall-title serif">{t.paywallTitle(bookTitle)}</h2>
              {chapter.summary ? (
                <p className="paywall-summary">
                  {t.paywallSummaryPrefix}
                  {chapter.summary}
                </p>
              ) : null}
              <p className="paywall-desc">{t.paywallDesc}</p>
              <BookCheckoutButton
                bookSlug={book.slug}
                priceLabel={formatBookPrice(book.pricing, locale)}
                isLoggedIn={Boolean(user)}
                returnPath={`/books/${book.slug}/${chapter.slug}/`}
              />
            </div>
          )}

          <nav className="reader-pager" aria-label={t.pagerAria}>
            <div>
              {prevChapter ? (
                <a
                  className="reader-pager-link"
                  href={withBase(`/books/${book.slug}/${prevChapter.slug}/`)}
                >
                  {t.prevChapter(prevChapter.title)}
                </a>
              ) : null}
            </div>
            <div>
              {nextChapter ? (
                <a
                  className="reader-pager-link"
                  href={withBase(`/books/${book.slug}/${nextChapter.slug}/`)}
                >
                  {t.nextChapter(nextChapter.title)}
                </a>
              ) : null}
            </div>
          </nav>
        </article>
      </div>
    </main>
  )
}
