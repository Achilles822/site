import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BookCheckoutButton } from "@/components/book-checkout-button"
import { CoverFrame } from "@/components/cover-frame"
import { getCurrentUser } from "@/lib/auth"
import { hasBookEntitlement } from "@/lib/book-entitlements"
import {
  formatBookPrice,
  formatBookStatus,
  isBookFree,
  readBook,
  type ChapterMeta,
} from "@/lib/books"
import { getMessages } from "@/lib/i18n"
import { isBooksEnabled } from "@/lib/features"
import { getServerLocale } from "@/lib/i18n-server"
import { booksDir, publicDir } from "@/lib/paths"
import { resolveCover } from "@/lib/posts"
import { absoluteUrl, getSiteUrl } from "@/lib/seo"
import { siteName, withBase } from "@/lib/site"
import { syncCheckoutSessionIfPaid } from "@/lib/stripe"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bookSlug: string }>
}): Promise<Metadata> {
  if (!isBooksEnabled()) return {}
  const { bookSlug } = await params
  const book = readBook(booksDir, bookSlug)
  if (!book) {
    return { title: "找不到这本书" }
  }
  const canonical = `/books/${book.slug}/`
  const coverState = resolveCover(book.cover, publicDir)
  return {
    title: book.title,
    description: book.description,
    alternates: { canonical },
    openGraph: {
      type: "book",
      url: canonical,
      title: `${book.title} · ${siteName}`,
      description: book.description,
      ...(coverState === "ready" && book.cover ? { images: [book.cover] } : {}),
    },
  }
}

function groupChaptersByPart(chapters: ChapterMeta[]): { part: string | null; items: ChapterMeta[] }[] {
  const groups: { part: string | null; items: ChapterMeta[] }[] = []
  for (const chapter of chapters) {
    const part = chapter.part ?? null
    const last = groups[groups.length - 1]
    if (last && last.part === part) {
      last.items.push(chapter)
    } else {
      groups.push({ part, items: [chapter] })
    }
  }
  return groups
}

export default async function BookDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ bookSlug: string }>
  searchParams: Promise<{ checkout?: string; session_id?: string }>
}) {
  if (!isBooksEnabled()) notFound()
  const { bookSlug } = await params
  const query = await searchParams
  const book = readBook(booksDir, bookSlug)
  if (!book) notFound()

  const locale = await getServerLocale()
  const t = getMessages(locale).books
  const isEn = locale === "en"
  const bookTitle = isEn && book.titleEn ? book.titleEn : book.title
  const bookSubtitle = isEn && book.subtitleEn ? book.subtitleEn : book.subtitle
  const bookDescription = isEn && book.descriptionEn ? book.descriptionEn : book.description

  const user = await getCurrentUser()
  const bookFree = isBookFree(book)
  let unlocked = bookFree

  if (!unlocked && user) {
    if (query.checkout === "success" && query.session_id) {
      await syncCheckoutSessionIfPaid(query.session_id, user.id, book.slug)
    }
    unlocked = await hasBookEntitlement(user.id, book.slug)
  }

  const cover = resolveCover(book.cover, publicDir)
  const firstFreeChapter = book.chapters.find((ch) => ch.access === "free") ?? book.chapters[0]
  const groups = groupChaptersByPart(book.chapters)
  const freeCount = book.chapters.filter((ch) => ch.access === "free").length
  const siteUrl = getSiteUrl()
  const bookJsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: bookTitle,
    ...(bookSubtitle ? { alternateName: bookSubtitle } : {}),
    description: bookDescription,
    url: absoluteUrl(`/books/${book.slug}/`, siteUrl),
    datePublished: book.publishedAt,
    inLanguage: locale === "en" ? "en" : "zh-CN",
    author: { "@type": "Organization", name: siteName, url: absoluteUrl("/", siteUrl) },
    publisher: { "@type": "Organization", name: siteName, url: absoluteUrl("/", siteUrl) },
    ...(cover === "ready" && book.cover ? { image: absoluteUrl(book.cover, siteUrl) } : {}),
    offers: {
      "@type": "Offer",
      price: (book.pricing.amountCents / 100).toFixed(2),
      priceCurrency: book.pricing.currency,
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`/books/${book.slug}/`, siteUrl),
    },
  }

  return (
    <main className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bookJsonLd) }}
      />
      <nav className="book-breadcrumb" aria-label={t.breadcrumbAria}>
        <a href={withBase("/books/")}>{t.backToBooks}</a>
      </nav>

      {query.checkout === "success" && unlocked ? (
        <p className="book-banner">{t.paymentConfirmed}</p>
      ) : null}

      <section className="book-hero">
        {cover === "empty" ? null : (
          <div className="book-hero-cover">
            <CoverFrame state={cover} src={book.cover} />
          </div>
        )}
        <div className="book-hero-info">
          <div className="book-card-meta">
            <span>{formatBookStatus(book.status, locale)}</span>
            <span>{t.chaptersMetaFull(book.chapters.length, freeCount)}</span>
            <span className="book-price-tag">
              {unlocked && !bookFree ? t.unlockedAll : formatBookPrice(book.pricing, locale)}
            </span>
          </div>
          <h1 className="article-title serif">{bookTitle}</h1>
          {bookSubtitle ? <p className="book-hero-subtitle">{bookSubtitle}</p> : null}
          <p className="book-hero-desc">{bookDescription}</p>

          <div className="book-hero-actions">
            {firstFreeChapter ? (
              <a
                className="site-btn site-btn-outline"
                href={withBase(`/books/${book.slug}/${firstFreeChapter.slug}/`)}
              >
                {unlocked ? t.startReading : t.readFirstFree}
              </a>
            ) : null}

            {!unlocked ? (
              <BookCheckoutButton
                bookSlug={book.slug}
                priceLabel={formatBookPrice(book.pricing, locale)}
                isLoggedIn={Boolean(user)}
                returnPath={`/books/${book.slug}/`}
              />
            ) : null}
          </div>
        </div>
      </section>

      <section className="book-toc-section" aria-labelledby="toc-heading">
        <h2 id="toc-heading" className="book-toc-heading serif">
          {t.tocHeading}
        </h2>

        {groups.map((group, idx) => (
          <div key={group.part ?? `part-${idx}`} className="book-toc-group">
            {group.part ? <h3 className="book-toc-part">{group.part}</h3> : null}
            <ol className="book-toc-list">
              {group.items.map((chapter) => {
                const canRead = unlocked || chapter.access === "free"
                return (
                  <li key={chapter.slug} className="book-toc-item">
                    <a
                      className="book-toc-link"
                      href={withBase(`/books/${book.slug}/${chapter.slug}/`)}
                    >
                      <div className="book-toc-main">
                        <span className="book-toc-title">{chapter.title}</span>
                        {chapter.summary ? (
                          <span className="book-toc-summary">{chapter.summary}</span>
                        ) : null}
                      </div>
                      <span className={canRead ? "chapter-badge chapter-badge-free" : "chapter-badge"}>
                        {chapter.access === "free"
                          ? t.badgeFree
                          : unlocked
                            ? t.badgeUnlocked
                            : t.badgePaid}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </section>
    </main>
  )
}
