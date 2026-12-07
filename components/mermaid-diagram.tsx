"use client"

import { useEffect, useId, useState } from "react"

type SiteTheme = "dark" | "light"

function getSiteTheme(): SiteTheme {
  if (typeof document === "undefined") return "light"
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light"
}

function getThemeVariables(mode: SiteTheme) {
  if (mode === "dark") {
    return {
      darkMode: true,
      background: "transparent",
      fontFamily: "var(--font-source-sans), var(--font-noto-sans), sans-serif",
      fontSize: "14px",
      primaryColor: "#22211e",
      primaryTextColor: "#f2f0ea",
      primaryBorderColor: "#574c2c",
      secondaryColor: "#1b1b1a",
      secondaryTextColor: "#e6e2d8",
      secondaryBorderColor: "#3a3832",
      tertiaryColor: "#171716",
      tertiaryTextColor: "#c9c4b8",
      tertiaryBorderColor: "#33322e",
      lineColor: "#b89b4a",
      textColor: "#f2f0ea",
      mainBkg: "#22211e",
      nodeBorder: "#574c2c",
      clusterBkg: "rgba(255, 255, 255, 0.025)",
      clusterBorder: "rgba(242, 240, 234, 0.16)",
      titleColor: "#e5d5a3",
      edgeLabelBackground: "#181817",
      actorBkg: "#22211e",
      actorBorder: "#6b5d34",
      actorTextColor: "#f2f0ea",
      actorLineColor: "rgba(242, 240, 234, 0.22)",
      signalColor: "#c9ab56",
      signalTextColor: "#e8e4da",
      labelBoxBkgColor: "#1f1e1b",
      labelBoxBorderColor: "#4b4228",
      labelTextColor: "#e5d5a3",
      noteBkgColor: "#242118",
      noteBorderColor: "#6b5d34",
      noteTextColor: "#ebe2c5",
      activationBkgColor: "#2c281c",
      activationBorderColor: "#8c7020",
      sequenceNumberColor: "#141414",
    }
  }

  return {
    darkMode: false,
    background: "transparent",
    fontFamily: "var(--font-source-sans), var(--font-noto-sans), sans-serif",
    fontSize: "14px",
    primaryColor: "#ffffff",
    primaryTextColor: "#222222",
    primaryBorderColor: "#c8b57c",
    secondaryColor: "#faf9f5",
    secondaryTextColor: "#333333",
    secondaryBorderColor: "#d8d3c5",
    tertiaryColor: "#f6f5f0",
    tertiaryTextColor: "#4a4842",
    tertiaryBorderColor: "#e0dcd0",
    lineColor: "#8c7020",
    textColor: "#222222",
    mainBkg: "#ffffff",
    nodeBorder: "#c8b57c",
    clusterBkg: "rgba(34, 34, 34, 0.025)",
    clusterBorder: "rgba(34, 34, 34, 0.15)",
    titleColor: "#5c4914",
    edgeLabelBackground: "#fafaf8",
    actorBkg: "#ffffff",
    actorBorder: "#b89b4a",
    actorTextColor: "#222222",
    actorLineColor: "rgba(34, 34, 34, 0.2)",
    signalColor: "#8c7020",
    signalTextColor: "#222222",
    labelBoxBkgColor: "#fdfcf7",
    labelBoxBorderColor: "#d4c38e",
    labelTextColor: "#5c4914",
    noteBkgColor: "#fdf9e7",
    noteBorderColor: "#d4b759",
    noteTextColor: "#453710",
    activationBkgColor: "#f7f1d9",
    activationBorderColor: "#b89b4a",
    sequenceNumberColor: "#ffffff",
  }
}

export function MermaidDiagram({ chart }: { chart: string }) {
  const reactId = useId().replace(/:/g, "")
  const [svg, setSvg] = useState<string>("")
  const [theme, setTheme] = useState<SiteTheme>("light")
  const [error, setError] = useState<boolean>(false)

  useEffect(() => {
    setTheme(getSiteTheme())
    const observer = new MutationObserver(() => {
      setTheme(getSiteTheme())
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false

    async function render() {
      try {
        const mermaid = (await import("mermaid")).default
        mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          themeVariables: getThemeVariables(theme),
          securityLevel: "loose",
          flowchart: {
            curve: "basis",
            padding: 18,
            nodeSpacing: 42,
            rankSpacing: 52,
            htmlLabels: true,
            useMaxWidth: true,
          },
          sequence: {
            actorMargin: 56,
            boxMargin: 12,
            messageMargin: 40,
            mirrorActors: false,
            useMaxWidth: true,
          },
        })
        const { svg: rendered } = await mermaid.render(`mermaid-${reactId}-${theme}`, chart)
        if (!cancelled) {
          setSvg(rendered)
          setError(false)
        }
      } catch {
        if (!cancelled) {
          setError(true)
        }
      }
    }

    render()
    return () => {
      cancelled = true
    }
  }, [chart, reactId, theme])

  if (error) {
    return (
      <pre className="mermaid-fallback">
        <code>{chart}</code>
      </pre>
    )
  }

  if (!svg) {
    return <div className="mermaid-diagram mermaid-loading">图表加载中…</div>
  }

  return (
    <figure className="mermaid-diagram">
      <div
        className="mermaid-canvas"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </figure>
  )
}
