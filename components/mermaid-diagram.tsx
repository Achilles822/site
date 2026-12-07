import { createHash } from "node:crypto"
import { renderMermaidSVG } from "beautiful-mermaid"

function scopeSvgIds(svg: string, prefix: string): string {
  const ids = new Set<string>()
  for (const match of svg.matchAll(/\bid="([^"]+)"/g)) {
    ids.add(match[1])
  }
  let scoped = svg
  for (const id of ids) {
    const nextId = `${prefix}-${id}`
    scoped = scoped
      .replaceAll(`id="${id}"`, `id="${nextId}"`)
      .replaceAll(`url(#${id})`, `url(#${nextId})`)
      .replaceAll(`href="#${id}"`, `href="#${nextId}"`)
  }
  return scoped
}

function stripExternalFontImports(svg: string): string {
  return svg
    .replace(/@import\s+url\([^)]+\);?\s*/g, "")
    .replace(
      /font-family:\s*'[^']+',\s*system-ui,\s*sans-serif;/g,
      "font-family: var(--font-source-sans), var(--font-noto-sans), system-ui, sans-serif;",
    )
}

export function MermaidDiagram({ chart }: { chart: string }) {
  try {
    const rawSvg = renderMermaidSVG(chart, {
      bg: "var(--mermaid-bg)",
      fg: "var(--mermaid-fg)",
      line: "var(--mermaid-line)",
      accent: "var(--mermaid-accent)",
      muted: "var(--mermaid-muted)",
      surface: "var(--mermaid-surface)",
      border: "var(--mermaid-border)",
      transparent: true,
      padding: 28,
      nodeSpacing: 32,
      layerSpacing: 44,
    })
    const hash = createHash("sha1").update(chart).digest("hex").slice(0, 8)
    const svg = scopeSvgIds(stripExternalFontImports(rawSvg), `m${hash}`)

    return (
      <figure className="mermaid-diagram">
        <div
          className="mermaid-canvas"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </figure>
    )
  } catch {
    return (
      <pre className="mermaid-fallback">
        <code>{chart}</code>
      </pre>
    )
  }
}
