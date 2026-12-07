import { afterEach, describe, expect, it } from "vitest"
import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import {
  absoluteUrl,
  buildHomeStructuredData,
  getSearchEngineVerification,
  getSiteUrl,
} from "@/lib/seo"

const ENV_KEYS = [
  "NEXT_PUBLIC_SITE_URL",
  "GOOGLE_SITE_VERIFICATION",
  "BING_SITE_VERIFICATION",
  "BAIDU_SITE_VERIFICATION",
  "YANDEX_SITE_VERIFICATION",
  "SO360_SITE_VERIFICATION",
  "SOGOU_SITE_VERIFICATION",
  "SHENMA_SITE_VERIFICATION",
  "BYTEDANCE_SITE_VERIFICATION",
  "NAVER_SITE_VERIFICATION",
] as const

const savedEnv: Record<string, string | undefined> = {}
for (const key of ENV_KEYS) {
  savedEnv[key] = process.env[key]
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key]
    else process.env[key] = savedEnv[key]
  }
})

describe("emptyset.site SEO", () => {
  it("默认站点 URL 为 https://emptyset.site，且忽略 localhost", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL
    expect(getSiteUrl()).toBe("https://emptyset.site")

    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000"
    expect(getSiteUrl()).toBe("https://emptyset.site")

    process.env.NEXT_PUBLIC_SITE_URL = "https://emptyset.site/"
    expect(getSiteUrl()).toBe("https://emptyset.site")
  })

  it("生成带尾斜杠的规范绝对路径", () => {
    expect(absoluteUrl("/")).toBe("https://emptyset.site/")
    expect(absoluteUrl("/books")).toBe("https://emptyset.site/books/")
    expect(absoluteUrl("/books/ai-coding-handbook/")).toBe(
      "https://emptyset.site/books/ai-coding-handbook/",
    )
    expect(absoluteUrl("/icons/emptyset.svg")).toBe("https://emptyset.site/icons/emptyset.svg")
  })

  it("robots 允许主流搜索引擎索引并屏蔽内部与登录路径", () => {
    const config = robots()
    expect(config.sitemap).toBe("https://emptyset.site/sitemap.xml")
    expect(config.host).toBe("emptyset.site")
    expect(config.rules).toEqual([
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/sign-in", "/sign-in/"],
      },
    ])
  })

  it("sitemap 包含首页、书籍、章节、关于我与文章页面", () => {
    const urls = sitemap().map((item) => item.url)
    expect(urls).toContain("https://emptyset.site/")
    expect(urls).toContain("https://emptyset.site/books/")
    expect(urls).toContain("https://emptyset.site/about/")
    expect(urls).toContain("https://emptyset.site/books/ai-coding-handbook/")
    expect(urls).toContain("https://emptyset.site/books/ai-coding-handbook/01-preface/")
    expect(urls).toContain("https://emptyset.site/posts/why-tauri-in-vibe-coding-era/")
    expect(urls.every((url) => url.endsWith("/"))).toBe(true)
  })

  it("按环境变量注入必应、百度、Yandex 等站长验证元标签", () => {
    for (const key of ENV_KEYS) delete process.env[key]
    expect(getSearchEngineVerification()).toBeUndefined()

    process.env.BING_SITE_VERIFICATION = "bing-token"
    process.env.BAIDU_SITE_VERIFICATION = "baidu-token"
    process.env.YANDEX_SITE_VERIFICATION = "yandex-token"
    process.env.SO360_SITE_VERIFICATION = "360-token"
    process.env.NAVER_SITE_VERIFICATION = "naver-token"

    expect(getSearchEngineVerification()).toEqual({
      yandex: "yandex-token",
      other: {
        "msvalidate.01": "bing-token",
        "baidu-site-verification": "baidu-token",
        "360-site-verification": "360-token",
        "naver-site-verification": "naver-token",
      },
    })
  })

  it("首页结构化数据包含 Organization、WebSite 与产品列表", () => {
    const data = buildHomeStructuredData("https://emptyset.site")
    expect(data["@context"]).toBe("https://schema.org")
    const types = data["@graph"].map((node) => node["@type"])
    expect(types).toEqual(["Organization", "WebSite", "ItemList"])
  })
})
