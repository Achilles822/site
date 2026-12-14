// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { ProductShowcase } from "../components/product-showcase"
import { SiteHeader } from "../components/site-header"
import { products } from "../lib/products"

afterEach(() => {
  cleanup()
})

describe("ProductShowcase", () => {
  it("渲染 VibePick、PodsPal、ResetDial 与 Morpho 产品卡片、封面图及外链跳转", () => {
    const { container } = render(<ProductShowcase products={products} />)

    const cards = container.querySelectorAll(".product-card")
    expect(cards.length).toBe(4)
    expect(products[0].id).toBe("vibepick")
    expect(products[0].href).toBe("https://vibepick.site")
    expect(products[1].id).toBe("podspal")
    expect(products[1].href).toBe("https://podspal.emptyset.site/")
    expect(products[2].id).toBe("resetdial")
    expect(products[2].href).toBe("https://resetdial.emptyset.site/")
    expect(products[3].id).toBe("morpho")
    expect(products[3].href).toBe("https://morpho.emptyset.site/zh")

    expect(screen.getByRole("heading", { name: "VibePick" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "PodsPal" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "ResetDial" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Morpho" })).toBeTruthy()
    expect(screen.getByText(products[0].description)).toBeTruthy()
    expect(screen.getByText(products[1].description)).toBeTruthy()
    expect(screen.getByText(products[2].description)).toBeTruthy()
    expect(screen.getByText(products[3].description)).toBeTruthy()

    const ctaLink = screen.getByRole("link", { name: new RegExp(products[0].ctaLabel) })
    expect(ctaLink.getAttribute("href")).toBe("https://vibepick.site")
    expect(ctaLink.getAttribute("target")).toBe("_blank")

    const podsCtaLink = screen.getByRole("link", { name: new RegExp(products[1].ctaLabel) })
    expect(podsCtaLink.getAttribute("href")).toBe("https://podspal.emptyset.site/")
    expect(podsCtaLink.getAttribute("target")).toBe("_blank")

    const resetDialCtaLink = screen.getByRole("link", { name: new RegExp(products[2].ctaLabel) })
    expect(resetDialCtaLink.getAttribute("href")).toBe("https://resetdial.emptyset.site/")
    expect(resetDialCtaLink.getAttribute("target")).toBe("_blank")

    const morphoCtaLink = screen.getByRole("link", { name: new RegExp(products[3].ctaLabel) })
    expect(morphoCtaLink.getAttribute("href")).toBe("https://morpho.emptyset.site/zh")
    expect(morphoCtaLink.getAttribute("target")).toBe("_blank")

    const installLink = screen.getByRole("link", {
      name: new RegExp(products[0].installLabel!),
    })
    expect(installLink.getAttribute("href")).toBe(
      "https://chromewebstore.google.com/detail/vibepick/mpmcegkpfikecjooglbbgdiobenfnkcg?hl=en",
    )
    expect(installLink.getAttribute("target")).toBe("_blank")

    const podsDownloadLink = screen.getByRole("link", {
      name: new RegExp(products[1].installLabel!),
    })
    expect(podsDownloadLink.getAttribute("href")).toBe(
      "https://github.com/Achilles822/podspal/releases/latest/download/PodsPal-Portable-x64.exe",
    )
    expect(podsDownloadLink.getAttribute("target")).toBe("_blank")

    const resetDialDownloadLink = screen.getByRole("link", {
      name: new RegExp(products[2].installLabel!),
    })
    expect(resetDialDownloadLink.getAttribute("href")).toBe(
      "https://github.com/Achilles822/resetdial/releases/latest",
    )
    expect(resetDialDownloadLink.getAttribute("target")).toBe("_blank")

    const morphoStudioLink = screen.getByRole("link", {
      name: new RegExp(products[3].installLabel!),
    })
    expect(morphoStudioLink.getAttribute("href")).toBe("https://morpho.emptyset.site/zh/studio")
    expect(morphoStudioLink.getAttribute("target")).toBe("_blank")

    const coverImg = screen.getByAltText(products[0].coverAlt)
    expect(coverImg.getAttribute("src")).toBe("/covers/vibepick-cover.webp")

    const podsCoverImg = screen.getByAltText(products[1].coverAlt)
    expect(podsCoverImg.getAttribute("src")).toBe("/covers/podspal-cover.webp")

    const resetDialCoverImg = screen.getByAltText(products[2].coverAlt)
    expect(resetDialCoverImg.getAttribute("src")).toBe("/covers/resetdial-cover.png")

    const morphoCoverImg = screen.getByAltText(products[3].coverAlt)
    expect(morphoCoverImg.getAttribute("src")).toBe("/covers/morpho-cover.jpg")

    expect(cards[0].classList.contains("product-card-reverse")).toBe(false)
    expect(cards[1].classList.contains("product-card-reverse")).toBe(true)
    expect(cards[2].classList.contains("product-card-reverse")).toBe(false)
    expect(cards[3].classList.contains("product-card-reverse")).toBe(true)
    expect(container.querySelector(".product-index")).toBeNull()
  })

  it("在顶栏右上角提供产品、文章、关于我导航", () => {
    render(<SiteHeader />)
    expect(screen.getByRole("link", { name: "产品" }).getAttribute("href")).toBe("/#products")
    expect(screen.getByRole("link", { name: "文章" }).getAttribute("href")).toBe("/#posts")
    expect(screen.getByRole("link", { name: "关于我" }).getAttribute("href")).toMatch(/^\/about\/?$/)
  })
})
