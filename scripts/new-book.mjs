#!/usr/bin/env node
import { existsSync, mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

function parseArgs(argv) {
  const positionals = []
  const flags = {}
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (token.startsWith("--")) {
      const key = token.slice(2)
      const next = argv[i + 1]
      if (next && !next.startsWith("--")) {
        flags[key] = next
        i += 1
      } else {
        flags[key] = "true"
      }
    } else {
      positionals.push(token)
    }
  }
  return { positionals, flags }
}

const { positionals, flags } = parseArgs(process.argv.slice(2))
const [slug, title] = positionals

if (!slug || !title) {
  console.error(
    '用法: pnpm new:book <book-slug> "<书名>" [--subtitle "副标题"] [--description "简介"] [--price 1990] [--currency USD] [--status serialized|published|draft]',
  )
  process.exit(1)
}

if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`错误: book-slug 只能包含小写字母、数字和连字符，收到: "${slug}"`)
  process.exit(1)
}

const root = process.cwd()
const bookDir = path.join(root, "content", "books", slug)
if (existsSync(bookDir)) {
  console.error(`错误: 书籍目录已存在: ${bookDir}`)
  process.exit(1)
}

const today = new Date().toISOString().slice(0, 10)
const subtitle = flags.subtitle ?? ""
const description = flags.description ?? `${title} — 多章节体系化教程与实践笔记。`
const amountCents = Number.isInteger(Number(flags.price)) && Number(flags.price) >= 0 ? Number(flags.price) : 0
const currency = (flags.currency ?? "USD").toUpperCase()
const status = flags.status ?? "serialized"

mkdirSync(bookDir, { recursive: true })

const bookYaml = `title: ${JSON.stringify(title)}
subtitle: ${JSON.stringify(subtitle)}
description: ${JSON.stringify(description)}
status: ${status}
publishedAt: ${JSON.stringify(today)}
pricing:
  currency: ${currency}
  amountCents: ${amountCents}
  stripePriceId: ""
`

const firstChapter = `---
title: 第一章：前言与阅读路线
part: 第一部分：导论
order: 1
access: free
summary: 介绍本书的目标读者、整体结构与阅读建议。
status: published
---

在这里开始撰写第一章的正文内容。
`

writeFileSync(path.join(bookDir, "book.yaml"), bookYaml, "utf8")
writeFileSync(path.join(bookDir, "01-preface.md"), firstChapter, "utf8")

console.log(`已创建新书: content/books/${slug}/`)
console.log(`- 元信息: content/books/${slug}/book.yaml`)
console.log(`- 试看章: content/books/${slug}/01-preface.md`)
console.log(`- 如需封面，请放入: public/covers/books/${slug}.jpg 并在 book.yaml 填写 cover`)
