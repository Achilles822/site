import type { ReactElement, ReactNode } from "react"
import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { MermaidDiagram } from "@/components/mermaid-diagram"
import { slugifyHeading } from "@/lib/toc"

function extractNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(extractNodeText).join("")
  if (node && typeof node === "object" && "props" in node) {
    return extractNodeText((node as ReactElement<{ children?: ReactNode }>).props?.children)
  }
  return ""
}

export function MarkdownBody({ source }: { source: string }) {
  const headingCounts = new Map<string, number>()

  function nextHeadingId(children: ReactNode): string {
    const base = slugifyHeading(extractNodeText(children))
    const count = headingCounts.get(base) ?? 0
    headingCounts.set(base, count + 1)
    return count === 0 ? base : `${base}-${count}`
  }

  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        h2({ children, ...props }) {
          return (
            <h2 id={nextHeadingId(children)} {...props}>
              {children}
            </h2>
          )
        },
        h3({ children, ...props }) {
          return (
            <h3 id={nextHeadingId(children)} {...props}>
              {children}
            </h3>
          )
        },
        pre({ children }) {
          const child = Array.isArray(children) ? children[0] : children
          if (
            child &&
            typeof child === "object" &&
            "props" in child &&
            typeof (child as ReactElement<{ className?: string }>).props?.className === "string" &&
            (child as ReactElement<{ className?: string }>).props.className?.includes("language-mermaid")
          ) {
            return <>{children}</>
          }
          return <pre>{children}</pre>
        },
        code({ className, children, ...props }) {
          if (className?.includes("language-mermaid")) {
            return <MermaidDiagram chart={String(children).replace(/\n$/, "")} />
          }
          return (
            <code className={className} {...props}>
              {children}
            </code>
          )
        },
        table({ children, ...props }) {
          return (
            <div className="article-table-wrap">
              <table {...props}>{children}</table>
            </div>
          )
        },
      }}
    >
      {source}
    </Markdown>
  )
}
