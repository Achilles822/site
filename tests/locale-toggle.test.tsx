// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { resetClientLocaleForTest } from "../components/locale-provider"
import { ProductShowcase } from "../components/product-showcase"
import { SiteHeader } from "../components/site-header"
import { products } from "../lib/products"

afterEach(() => {
  cleanup()
  resetClientLocaleForTest("zh")
  document.documentElement.removeAttribute("data-locale")
  document.documentElement.lang = "zh-CN"
  document.cookie = "locale=; path=/; max-age=0"
  localStorage.clear()
})

describe("LocaleToggle", () => {
  it("在顶栏右上角切换中英文，并同步更新导航、产品文案与持久化状态", () => {
    render(
      <>
        <SiteHeader />
        <ProductShowcase products={products} />
      </>,
    )

    expect(screen.getByRole("link", { name: "产品" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "关于我" })).toBeTruthy()
    expect(screen.getByText(products[0].description)).toBeTruthy()

    const toggle = screen.getByRole("button", { name: "切换中英文" })
    fireEvent.click(toggle)

    expect(document.documentElement.dataset.locale).toBe("en")
    expect(document.documentElement.lang).toBe("en")
    expect(localStorage.getItem("locale")).toBe("en")
    expect(document.cookie).toContain("locale=en")

    expect(screen.getByRole("link", { name: "Products" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Posts" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "About" })).toBeTruthy()
    expect(screen.getByText(products[0].descriptionEn)).toBeTruthy()
    expect(screen.getByRole("link", { name: new RegExp(products[0].ctaLabelEn) })).toBeTruthy()

    const enToggle = screen.getByRole("button", { name: "Switch language" })
    fireEvent.click(enToggle)

    expect(document.documentElement.dataset.locale).toBe("zh")
    expect(document.documentElement.lang).toBe("zh-CN")
    expect(localStorage.getItem("locale")).toBe("zh")
    expect(screen.getByRole("link", { name: "产品" })).toBeTruthy()
    expect(screen.getByText(products[0].description)).toBeTruthy()
  })
})
