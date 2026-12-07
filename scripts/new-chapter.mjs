#!/usr/bin/env node
import { existsSync, readdirSync, writeFileSync } from "node:fs"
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
const [bookSlug, chapterName, title] = positionals

if (!bookSlug || !chapterName || !title) {
  console.error(
    '用法: pnpm new:chapter <book-slug> <chapter-slug> "<章节标题>" [--free|--paid] [--part "分卷名"] [--summary "本章提要"] [--draft]',
  )
  process.exit(1)
}

if (!/^[a-z0-9-]+$/.test(bookSlug) || !/^[a-z0-9-]+$/.test(chapterName)) {
  console.error("错误: book-slug 和 chapter-slug 只能包含小写字母、数字和连字符")
  process.exit(1)
}

const root = process.cwd()
const bookDir = path.join(root, "content", "books", bookSlug)
if (!existsSync(path.join(bookDir, "book.yaml"))) {
  console.error(`错误: 找不到书籍 content/books/${bookSlug}/book.yaml`)
  process.exit(1)
}

const existingOrders = readdirSync(bookDir)
  .filter((name) => name.endsWith(".md"))
  .map((name) => {
    const match = /^(\d+)(?:-|$)/.exec(name)
    return match ? Number(match[1]) : 0
  })

const nextOrder = existingOrders.length > 0 ? Math.max(...existingOrders) + 1 : 1
const prefix = String(nextOrder).padStart(2, "0")
const cleanSlug = chapterName.replace(/^\d+-/, "")
const fileName = `${prefix}-${cleanSlug}.md`
const targetPath = path.join(bookDir, fileName)

if (existsSync(targetPath)) {
  console.error(`错误: 章节文件已存在: ${targetPath}`)
  process.exit(1)
}

const access = flags.free === "true" ? "free" : "paid"
const status = flags.draft === "true" ? "draft" : "published"
const partLine = flags.part ? `part: ${JSON.stringify(flags.part)}\n` : ""
const summary = flags.summary ?? ""

const content = `---
title: ${JSON.stringify(title)}
${partLine}order: ${nextOrder}
access: ${access}
summary: ${JSON.stringify(summary)}
status: ${status}
---

在这里撰写「${title}」的正文内容。
`

writeFileSync(targetPath, content, "utf8")
console.log(`已新增章节: content/books/${bookSlug}/${fileName}`)
console.log(`- 序号: ${nextOrder} | 权限: ${access} | 状态: ${status}`)
