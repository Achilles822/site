"use client"

import { useLocale } from "@/components/locale-provider"
import { getMessages } from "@/lib/i18n"
import { withBase } from "@/lib/site"

export default function NotFound() {
  const locale = useLocale()
  const t = getMessages(locale).notFound
  return (
    <main className="page">
      <h1 className="article-title serif">{t.title}</h1>
      <p>
        <a className="not-found-link" href={withBase("/")}>
          {t.backHome}
        </a>
      </p>
    </main>
  )
}
