#!/usr/bin/env node
/**
 * Submit emptyset.site URLs to IndexNow (Bing, Yandex, Naver, Seznam, Yep, Amazon)
 * and optionally Baidu Webmaster Push API.
 *
 * Usage:
 *   pnpm seo:submit
 *   pnpm seo:submit -- --dry-run
 *   BAIDU_PUSH_TOKEN=xxx pnpm seo:submit
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://emptyset.site")
  .trim()
  .replace(/\/+$/, "")
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || "e7b49c2a61d84f05a3e19c7b4d2f8061").trim()
const BAIDU_PUSH_TOKEN = (process.env.BAIDU_PUSH_TOKEN || "").trim()
const DRY_RUN = process.argv.includes("--dry-run")

const ROOT = process.cwd()

function collectUrls() {
  const urls = new Set([`${SITE_URL}/`, `${SITE_URL}/books/`, `${SITE_URL}/about/`])

  const booksDir = path.join(ROOT, "content", "books")
  if (existsSync(booksDir)) {
    for (const bookSlug of readdirSync(booksDir)) {
      const bookPath = path.join(booksDir, bookSlug)
      const yamlPath = path.join(bookPath, "book.yaml")
      if (!statSync(bookPath).isDirectory() || !existsSync(yamlPath)) continue
      const yamlRaw = readFileSync(yamlPath, "utf8")
      if (/^\s*status:\s*draft\s*$/m.test(yamlRaw)) continue

      urls.add(`${SITE_URL}/books/${bookSlug}/`)
      for (const file of readdirSync(bookPath)) {
        if (!file.endsWith(".md")) continue
        const chapterRaw = readFileSync(path.join(bookPath, file), "utf8")
        if (/^\s*status:\s*draft\s*$/m.test(chapterRaw)) continue
        const chapterSlug = file.slice(0, -3)
        urls.add(`${SITE_URL}/books/${bookSlug}/${chapterSlug}/`)
      }
    }
  }

  const postsDir = path.join(ROOT, "content", "posts")
  if (existsSync(postsDir)) {
    for (const file of readdirSync(postsDir)) {
      if (!file.endsWith(".md")) continue
      const slug = file.slice(0, -3)
      urls.add(`${SITE_URL}/posts/${slug}/`)
    }
  }

  return [...urls].sort()
}

async function submitIndexNow(urlList) {
  const host = new URL(SITE_URL).host
  const keyLocation = `${SITE_URL}/${INDEXNOW_KEY}.txt`
  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation,
    urlList,
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  })
  const text = await res.text()
  console.log(`[IndexNow] HTTP ${res.status} ${res.statusText}${text ? ` — ${text}` : ""}`)
  if (!res.ok) {
    console.warn(
      `[IndexNow] 请确认 ${keyLocation} 已部署上线且返回内容为 ${INDEXNOW_KEY}。`,
    )
  }
}

async function submitBaidu(urlList) {
  if (!BAIDU_PUSH_TOKEN) {
    console.log("[Baidu] 未设置 BAIDU_PUSH_TOKEN，跳过百度普通收录 API 推送。")
    return
  }

  const endpoint = `http://data.zz.baidu.com/urls?site=${encodeURIComponent(SITE_URL)}&token=${encodeURIComponent(BAIDU_PUSH_TOKEN)}`
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: urlList.join("\n"),
  })
  const text = await res.text()
  console.log(`[Baidu] HTTP ${res.status} ${res.statusText} — ${text}`)
}

async function main() {
  const urls = collectUrls()
  console.log(`Target site: ${SITE_URL}`)
  console.log(`Collected ${urls.length} URLs:`)
  for (const url of urls) {
    console.log(`  - ${url}`)
  }

  if (DRY_RUN) {
    console.log("\n[dry-run] 未发送网络请求。")
    return
  }

  await submitIndexNow(urls)
  await submitBaidu(urls)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
