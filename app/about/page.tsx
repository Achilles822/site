import { existsSync } from "node:fs"
import type { Metadata } from "next"
import { AboutView } from "@/components/about-view"
import { readAbout } from "@/lib/about"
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

export default function AboutPage() {
  const aboutZh = readAbout(aboutPath)
  const aboutEn = existsSync(aboutEnPath) ? readAbout(aboutEnPath) : null
  return (
    <AboutView
      zhTitle={aboutZh.title}
      zhBody={<MarkdownBody source={aboutZh.body} />}
      enTitle={aboutEn?.title}
      enBody={aboutEn ? <MarkdownBody source={aboutEn.body} /> : undefined}
    />
  )
}
