import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import {
  formatBookPrice,
  isBookFree,
  listBooks,
  parseBookMeta,
  parseChapter,
  readBook,
  readChapter,
} from "../lib/books"

const tempDirs: string[] = []

function makeTempDir() {
  const dir = mkdtempSync(path.join(os.tmpdir(), "books-test-"))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe("books content model", () => {
  it("解析 book.yaml 并校验必填字段", () => {
    const meta = parseBookMeta(
      "demo-book",
      `title: 演示书籍
subtitle: 副标题
description: 简介内容
status: serialized
publishedAt: "2026-12-01"
pricing:
  currency: USD
  amountCents: 1990
`,
    )
    expect(meta.slug).toBe("demo-book")
    expect(meta.title).toBe("演示书籍")
    expect(isBookFree(meta)).toBe(false)
    expect(formatBookPrice(meta.pricing)).toContain("19.9")

    expect(() =>
      parseBookMeta("bad", `description: missing title\npublishedAt: "2026-12-01"`),
    ).toThrow(/title/)
  })

  it("按 order 升序排列章节，并过滤 draft 章节", () => {
    const dir = makeTempDir()
    const bookDir = path.join(dir, "sample-book")
    mkdirSync(bookDir, { recursive: true })

    writeFileSync(
      path.join(bookDir, "book.yaml"),
      `title: 示例书
description: 示例简介
status: published
publishedAt: "2026-12-01"
pricing:
  currency: USD
  amountCents: 990
`,
    )
    writeFileSync(
      path.join(bookDir, "02-paid.md"),
      `---
title: 第二章
order: 2
access: paid
summary: 付费章节
---
付费正文`,
    )
    writeFileSync(
      path.join(bookDir, "01-free.md"),
      `---
title: 第一章
order: 1
access: free
---
试看正文`,
    )
    writeFileSync(
      path.join(bookDir, "03-draft.md"),
      `---
title: 第三章草稿
order: 3
access: paid
status: draft
---
未发布`,
    )

    const books = listBooks(dir)
    expect(books).toHaveLength(1)
    expect(books[0].chapters.map((c) => c.slug)).toEqual(["01-free", "02-paid"])
    expect(books[0].chapters[0].access).toBe("free")
    expect(books[0].chapters[1].access).toBe("paid")

    const chapter = readChapter(dir, "sample-book", "02-paid")
    expect(chapter?.body).toBe("付费正文")
    expect(readChapter(dir, "sample-book", "03-draft")).toBeNull()
    expect(readBook(dir, "non-existent")).toBeNull()
  })

  it("非法 access 字段会抛出错误", () => {
    expect(() =>
      parseChapter(
        "demo",
        "01-bad",
        `---
title: 错误章节
access: invalid
---
内容`,
      ),
    ).toThrow(/access/)
  })
})
