import type { Metadata } from "next"
import { siteName } from "@/lib/site"

export const DEFAULT_SITE_URL = "https://emptyset.site"
export const DEFAULT_INDEXNOW_KEY = "e7b49c2a61d84f05a3e19c7b4d2f8061"

export const siteDescription =
  "EmptySet Software 独立软件工作室与技术出版站点：打造 VibePick（AI 编程 Chrome 网页元素拾取器）、PodsPal（Windows 蓝牙耳机电量伴侣）以及面向一线开发者的 AI 编程工程化书籍与笔记。"

export const siteKeywords = [
  "EmptySet Software",
  "emptyset.site",
  "VibePick",
  "PodsPal",
  "AI 编程工程化手册",
  "AI 编程 Chrome 扩展",
  "网页元素拾取器",
  "Windows AirPods 电量",
  "独立开发者",
  "独立软件工作室",
  "Developer Tools",
  "Local-first software",
]

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!raw) return DEFAULT_SITE_URL
  try {
    const parsed = new URL(raw)
    if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
      return DEFAULT_SITE_URL
    }
    return parsed.origin
  } catch {
    return DEFAULT_SITE_URL
  }
}

export function getIndexNowKey(): string {
  return process.env.INDEXNOW_KEY?.trim() || DEFAULT_INDEXNOW_KEY
}

export function normalizeTrailingSlashPath(pathname: string): string {
  if (!pathname || pathname === "/") return "/"
  const withLeading = pathname.startsWith("/") ? pathname : `/${pathname}`
  if (/\.[a-z0-9]+$/i.test(withLeading)) return withLeading
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`
}

export function absoluteUrl(pathname = "/", baseUrl = getSiteUrl()): string {
  const normalized = normalizeTrailingSlashPath(pathname)
  return new URL(normalized, `${baseUrl.replace(/\/+$/, "")}/`).toString()
}

export function getSearchEngineVerification(): Metadata["verification"] | undefined {
  const google = process.env.GOOGLE_SITE_VERIFICATION?.trim()
  const yandex = process.env.YANDEX_SITE_VERIFICATION?.trim()

  const otherEntries: [string, string | undefined][] = [
    ["msvalidate.01", process.env.BING_SITE_VERIFICATION?.trim()],
    ["baidu-site-verification", process.env.BAIDU_SITE_VERIFICATION?.trim()],
    ["360-site-verification", process.env.SO360_SITE_VERIFICATION?.trim()],
    ["sogou_site_verification", process.env.SOGOU_SITE_VERIFICATION?.trim()],
    ["shenma-site-verification", process.env.SHENMA_SITE_VERIFICATION?.trim()],
    ["bytedance-verification-code", process.env.BYTEDANCE_SITE_VERIFICATION?.trim()],
    ["naver-site-verification", process.env.NAVER_SITE_VERIFICATION?.trim()],
  ]

  const other: Record<string, string> = {}
  for (const [key, value] of otherEntries) {
    if (value) {
      other[key] = value
    }
  }

  const verification: NonNullable<Metadata["verification"]> = {}
  if (google) verification.google = google
  if (yandex) verification.yandex = yandex
  if (Object.keys(other).length > 0) verification.other = other

  return Object.keys(verification).length > 0 ? verification : undefined
}

export function buildHomeStructuredData(baseUrl = getSiteUrl()) {
  const homeUrl = absoluteUrl("/", baseUrl)
  const logoUrl = absoluteUrl("/icons/emptyset.svg", baseUrl)

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${homeUrl}#organization`,
        name: siteName,
        url: homeUrl,
        logo: logoUrl,
        description: siteDescription,
        sameAs: [
          "https://vibepick.site",
          "https://podspal.emptyset.site/",
          "https://github.com/Achilles822/podspal",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${homeUrl}#website`,
        name: siteName,
        alternateName: ["EmptySet", "空集软件"],
        url: homeUrl,
        description: siteDescription,
        inLanguage: ["zh-CN", "en"],
        publisher: {
          "@id": `${homeUrl}#organization`,
        },
      },
      {
        "@type": "ItemList",
        name: "EmptySet Software Products",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            item: {
              "@type": "SoftwareApplication",
              name: "VibePick",
              applicationCategory: "DeveloperApplication",
              operatingSystem: "Chrome, Chromium",
              url: "https://vibepick.site",
              image: absoluteUrl("/covers/vibepick-cover.png", baseUrl),
              description:
                "面向 AI 编程的 Chrome 网页元素拾取器，一键复制结构化 AI Prompt、选择器、React/Vue 组件路径、Markdown、UI 规格及长截图。",
              publisher: { "@id": `${homeUrl}#organization` },
            },
          },
          {
            "@type": "ListItem",
            position: 2,
            item: {
              "@type": "SoftwareApplication",
              name: "PodsPal",
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "Windows 10, Windows 11",
              url: "https://podspal.emptyset.site/",
              image: absoluteUrl("/covers/podspal-cover.png", baseUrl),
              description:
                "面向 Windows 10/11 的开源免驱动液态玻璃蓝牙耳机伴侣，支持 AirPods、Beats、Sony 实时电量弹窗与设备管理。",
              publisher: { "@id": `${homeUrl}#organization` },
            },
          },
        ],
      },
    ],
  }
}
