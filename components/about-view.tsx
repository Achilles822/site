"use client"

import type { ReactNode } from "react"
import { useLocale } from "@/components/locale-provider"

export function AboutView({
  zhTitle,
  zhBody,
  enTitle,
  enBody,
}: {
  zhTitle: string
  zhBody: ReactNode
  enTitle?: string
  enBody?: ReactNode
}) {
  const locale = useLocale()
  const useEn = locale === "en" && Boolean(enTitle && enBody)

  return (
    <article className="page">
      <h1 className="article-title serif">{useEn ? enTitle : zhTitle}</h1>
      <div className="article-body">{useEn ? enBody : zhBody}</div>
    </article>
  )
}
