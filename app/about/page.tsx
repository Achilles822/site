import { existsSync } from "node:fs"
import type { Metadata } from "next"
import { readAbout } from "@/lib/about"
import { getServerLocale } from "@/lib/i18n-server"
import { MarkdownBody } from "@/lib/markdown"
import { aboutEnPath, aboutPath } from "@/lib/paths"

export const metadata: Metadata = {
  title: "关于我",
  description: "关于 EmptySet Software 独立软件工作室、产品作品与技术写作。",
  alternates: {
    canonical: "/about/",
  },
  openGraph: {
    title: "关于我 · EmptySet Software",
    description: "关于 EmptySet Software 独立软件工作室、产品作品与技术写作。",
    url: "/about/",
  },
}

export default async function AboutPage() {
  const locale = await getServerLocale()
  const targetPath = locale === "en" && existsSync(aboutEnPath) ? aboutEnPath : aboutPath
  const about = readAbout(targetPath)
  return (
    <article className="page">
      <h1 className="article-title serif">{about.title}</h1>
      <div className="article-body">
        <MarkdownBody source={about.body} />
      </div>
    </article>
  )
}
