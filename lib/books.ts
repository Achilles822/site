import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { JSON_SCHEMA, load as loadYaml } from "js-yaml"

export type ChapterAccess = "free" | "paid"
export type BookStatus = "draft" | "serialized" | "published"
export type ChapterStatus = "draft" | "published"

export interface BookPricing {
  currency: string
  amountCents: number
  stripePriceId?: string
}

export interface BookMeta {
  slug: string
  title: string
  titleEn?: string
  subtitle: string
  subtitleEn?: string
  description: string
  descriptionEn?: string
  cover: string | undefined
  status: BookStatus
  publishedAt: string
  pricing: BookPricing
}

export interface ChapterMeta {
  bookSlug: string
  slug: string
  title: string
  part: string | undefined
  order: number
  access: ChapterAccess
  summary: string
  status: ChapterStatus
}

export interface Chapter extends ChapterMeta {
  body: string
}

export interface BookWithChapters extends BookMeta {
  chapters: ChapterMeta[]
}

const SLUG_RE = /^[A-Za-z0-9-]+$/

function isIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utc = new Date(Date.UTC(year, month - 1, day))
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day
}

function inferOrderFromSlug(slug: string): number {
  const match = /^(\d+)(?:-|$)/.exec(slug)
  return match ? Number(match[1]) : 9999
}

export function parseBookMeta(slug: string, rawYaml: string): BookMeta {
  const parsed = loadYaml(rawYaml, { schema: JSON_SCHEMA })
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`content/books/${slug}/book.yaml 格式无效`)
  }
  const data = parsed as Record<string, unknown>
  if (typeof data.title !== "string" || data.title.trim() === "") {
    throw new Error(`content/books/${slug}/book.yaml 缺少 title`)
  }
  if (typeof data.description !== "string" || data.description.trim() === "") {
    throw new Error(`content/books/${slug}/book.yaml 缺少 description`)
  }
  if (typeof data.publishedAt !== "string" || !isIsoDate(data.publishedAt)) {
    throw new Error(`content/books/${slug}/book.yaml 缺少有效的 publishedAt (YYYY-MM-DD)`)
  }

  const status = (data.status ?? "published") as unknown
  if (status !== "draft" && status !== "serialized" && status !== "published") {
    throw new Error(`content/books/${slug}/book.yaml 的 status 无效`)
  }

  const rawPricing = (data.pricing ?? {}) as Record<string, unknown>
  const currency =
    typeof rawPricing.currency === "string" && rawPricing.currency.trim() !== ""
      ? rawPricing.currency.trim().toUpperCase()
      : "USD"
  const amountCents =
    typeof rawPricing.amountCents === "number" &&
    Number.isInteger(rawPricing.amountCents) &&
    rawPricing.amountCents >= 0
      ? rawPricing.amountCents
      : 0
  const stripePriceId =
    typeof rawPricing.stripePriceId === "string" && rawPricing.stripePriceId.trim() !== ""
      ? rawPricing.stripePriceId.trim()
      : undefined

  if (data.cover !== undefined && typeof data.cover !== "string") {
    throw new Error(`content/books/${slug}/book.yaml 的 cover 必须是字符串`)
  }
  if (data.subtitle !== undefined && typeof data.subtitle !== "string") {
    throw new Error(`content/books/${slug}/book.yaml 的 subtitle 必须是字符串`)
  }

  return {
    slug,
    title: data.title.trim(),
    titleEn: typeof data.titleEn === "string" && data.titleEn.trim() !== "" ? data.titleEn.trim() : undefined,
    subtitle: typeof data.subtitle === "string" ? data.subtitle.trim() : "",
    subtitleEn:
      typeof data.subtitleEn === "string" && data.subtitleEn.trim() !== ""
        ? data.subtitleEn.trim()
        : undefined,
    description: data.description.trim(),
    descriptionEn:
      typeof data.descriptionEn === "string" && data.descriptionEn.trim() !== ""
        ? data.descriptionEn.trim()
        : undefined,
    cover: typeof data.cover === "string" && data.cover.trim() !== "" ? data.cover.trim() : undefined,
    status,
    publishedAt: data.publishedAt,
    pricing: {
      currency,
      amountCents,
      stripePriceId,
    },
  }
}

export function parseChapter(bookSlug: string, chapterSlug: string, raw: string): Chapter {
  const parsed = matter(raw, {
    engines: {
      yaml: {
        parse: (input: string) => loadYaml(input, { schema: JSON_SCHEMA }) ?? {},
      },
    },
  })
  const data: Record<string, unknown> = parsed.data
  if (typeof data.title !== "string" || data.title.trim() === "") {
    throw new Error(`content/books/${bookSlug}/${chapterSlug}.md 缺少 title`)
  }

  const access = (data.access ?? "paid") as unknown
  if (access !== "free" && access !== "paid") {
    throw new Error(`content/books/${bookSlug}/${chapterSlug}.md 的 access 必须是 free 或 paid`)
  }

  const status = (data.status ?? "published") as unknown
  if (status !== "draft" && status !== "published") {
    throw new Error(`content/books/${bookSlug}/${chapterSlug}.md 的 status 必须是 draft 或 published`)
  }

  const order =
    typeof data.order === "number" && Number.isFinite(data.order)
      ? data.order
      : inferOrderFromSlug(chapterSlug)

  const part =
    typeof data.part === "string" && data.part.trim() !== "" ? data.part.trim() : undefined
  const summary = typeof data.summary === "string" ? data.summary.trim() : ""

  return {
    bookSlug,
    slug: chapterSlug,
    title: data.title.trim(),
    part,
    order,
    access,
    summary,
    status,
    body: parsed.content.trimStart(),
  }
}

export function sortChapters<T extends ChapterMeta>(chapters: readonly T[]): T[] {
  return [...chapters].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order
    if (a.slug < b.slug) return -1
    if (a.slug > b.slug) return 1
    return 0
  })
}

export function listChapters(booksRootDir: string, bookSlug: string): ChapterMeta[] {
  if (!SLUG_RE.test(bookSlug)) return []
  const dir = path.join(booksRootDir, bookSlug)
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return []

  const chapters: ChapterMeta[] = []
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".md")) continue
    const fullPath = path.join(dir, name)
    if (!statSync(fullPath).isFile()) continue
    const chapterSlug = name.slice(0, -".md".length)
    if (!SLUG_RE.test(chapterSlug)) continue
    const parsed = parseChapter(bookSlug, chapterSlug, readFileSync(fullPath, "utf8"))
    if (parsed.status === "draft") continue
    const { body: _omit, ...meta } = parsed
    chapters.push(meta)
  }

  return sortChapters(chapters)
}

export function readBook(booksRootDir: string, bookSlug: string): BookWithChapters | null {
  if (!SLUG_RE.test(bookSlug)) return null
  const yamlPath = path.join(booksRootDir, bookSlug, "book.yaml")
  if (!existsSync(yamlPath) || !statSync(yamlPath).isFile()) return null
  const meta = parseBookMeta(bookSlug, readFileSync(yamlPath, "utf8"))
  if (meta.status === "draft") return null
  const chapters = listChapters(booksRootDir, bookSlug)
  return { ...meta, chapters }
}

export function listBooks(booksRootDir: string): BookWithChapters[] {
  if (!existsSync(booksRootDir)) return []
  const items: BookWithChapters[] = []
  for (const entry of readdirSync(booksRootDir)) {
    if (!SLUG_RE.test(entry)) continue
    const fullPath = path.join(booksRootDir, entry)
    if (!statSync(fullPath).isDirectory()) continue
    const book = readBook(booksRootDir, entry)
    if (book) items.push(book)
  }
  return items.sort((a, b) => {
    if (a.publishedAt !== b.publishedAt) return a.publishedAt < b.publishedAt ? 1 : -1
    if (a.slug < b.slug) return -1
    if (a.slug > b.slug) return 1
    return 0
  })
}

export function readChapter(
  booksRootDir: string,
  bookSlug: string,
  chapterSlug: string,
): Chapter | null {
  if (!SLUG_RE.test(bookSlug) || !SLUG_RE.test(chapterSlug)) return null
  const fullPath = path.join(booksRootDir, bookSlug, `${chapterSlug}.md`)
  if (!existsSync(fullPath) || !statSync(fullPath).isFile()) return null
  const parsed = parseChapter(bookSlug, chapterSlug, readFileSync(fullPath, "utf8"))
  if (parsed.status === "draft") return null
  return parsed
}

export function isBookFree(book: Pick<BookMeta, "pricing">): boolean {
  return book.pricing.amountCents <= 0
}

export function formatBookPrice(pricing: BookPricing, locale: "zh" | "en" = "zh"): string {
  if (pricing.amountCents <= 0) return locale === "en" ? "Free" : "免费"
  const amount = pricing.amountCents / 100
  try {
    return new Intl.NumberFormat(locale === "en" ? "en-US" : "zh-CN", {
      style: "currency",
      currency: pricing.currency,
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount)
  } catch {
    return `${pricing.currency} ${amount.toFixed(2)}`
  }
}

export function formatBookStatus(status: BookStatus, locale: "zh" | "en" = "zh"): string {
  if (locale === "en") {
    if (status === "serialized") return "Ongoing"
    if (status === "published") return "Completed"
    return "Draft"
  }
  if (status === "serialized") return "连载中"
  if (status === "published") return "已完结"
  return "草稿"
}
