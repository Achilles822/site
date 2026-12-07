// @vitest-environment jsdom
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { MarkdownBody } from "../lib/markdown"

describe("MarkdownBody", () => {
  it("把删除线渲染成 del", () => {
    render(<MarkdownBody source={"~~划掉~~"} />)
    expect(document.querySelector("del")?.textContent).toBe("划掉")
  })

  it("不把原始 HTML 当成脚本执行", () => {
    const { container } = render(<MarkdownBody source={"<script>alert(1)</script>"} />)
    expect(container.querySelector("script")).toBeNull()
    expect(screen.getByText("<script>alert(1)</script>")).toBeTruthy()
  })

  it("同步将 mermaid 代码块渲染为内联 SVG 且不含外部字体 import", () => {
    const { container } = render(
      <MarkdownBody source={"```mermaid\nflowchart LR\n  A(起点) --> B(终点)\n```"} />,
    )
    const svg = container.querySelector(".mermaid-canvas svg")
    expect(svg).toBeTruthy()
    expect(container.innerHTML).not.toContain("fonts.googleapis.com")
    expect(container.innerHTML).toContain("起点")
    expect(container.innerHTML).toContain("终点")
  })
})
