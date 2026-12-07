import { afterEach, describe, expect, it, vi } from "vitest"
import sitemap from "../app/sitemap"
import { isBooksEnabled } from "../lib/features"

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("isBooksEnabled", () => {
  it("线上生产环境默认隐藏 Books 且不输出到 sitemap", () => {
    vi.stubEnv("NODE_ENV", "production")
    vi.stubEnv("NEXT_PUBLIC_ENABLE_BOOKS", "")
    expect(isBooksEnabled()).toBe(false)

    const urls = sitemap().map((item) => item.url)
    expect(urls.some((url) => url.includes("/books/"))).toBe(false)
    expect(urls).toContain("https://emptyset.site/posts/why-tauri-in-vibe-coding-era/")
  })

  it("显式设置 NEXT_PUBLIC_ENABLE_BOOKS=true 时可在生产环境开启", () => {
    vi.stubEnv("NODE_ENV", "production")
    vi.stubEnv("NEXT_PUBLIC_ENABLE_BOOKS", "true")
    expect(isBooksEnabled()).toBe(true)
  })

  it("开发与测试环境默认开启", () => {
    vi.stubEnv("NODE_ENV", "development")
    vi.stubEnv("NEXT_PUBLIC_ENABLE_BOOKS", "")
    expect(isBooksEnabled()).toBe(true)
  })
})
