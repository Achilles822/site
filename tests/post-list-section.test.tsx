// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { PostListSection, type HomePostItem } from "../components/post-list-section"

const sampleItems: HomePostItem[] = [
  {
    slug: "why-tauri-in-vibe-coding-era",
    title: "Vibe Coding 时代的桌面应用，为什么是 Tauri",
    description: "桌面框架选型对比",
    cover: "/covers/why-tauri-in-vibe-coding-era.jpg",
    coverState: "ready",
    pinned: false,
    dateZh: "2026年12月7日",
    dateEn: "Dec 7, 2026",
  },
  {
    slug: "morning-light",
    title: "窗台上的光",
    description: "十一月的早晨",
    cover: undefined,
    coverState: "empty",
    pinned: true,
    dateZh: "2026年11月20日",
    dateEn: "Nov 20, 2026",
  },
]

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

describe("PostListSection", () => {
  it("支持在封面卡片与标题文字列表视图之间切换", () => {
    render(<PostListSection items={sampleItems} />)

    expect(document.querySelector(".list")).toBeTruthy()
    expect(document.querySelector(".post-text-list")).toBeNull()
    expect(screen.getByText("Vibe Coding 时代的桌面应用，为什么是 Tauri")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "列表" }))
    expect(document.querySelector(".post-text-list")).toBeTruthy()
    expect(document.querySelector(".list")).toBeNull()
    expect(document.body.textContent).toContain("※ 2026年11月20日")

    fireEvent.click(screen.getByRole("button", { name: "封面" }))
    expect(document.querySelector(".list")).toBeTruthy()
  })
})
