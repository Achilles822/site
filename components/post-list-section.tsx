"use client"

import { useEffect, useState } from "react"
import { CoverFrame } from "@/components/cover-frame"
import { useLocale } from "@/components/locale-provider"
import { getMessages } from "@/lib/i18n"
import type { CoverState } from "@/lib/posts"
import { withBase } from "@/lib/site"

export type HomePostItem = {
  slug: string
  title: string
  description: string
  cover: string | undefined
  coverState: CoverState
  pinned: boolean
  dateZh: string
  dateEn: string
}

type ViewMode = "cards" | "list"

const storageKey = "home-posts-view"

export function PostListSection({ items }: { items: HomePostItem[] }) {
  const locale = useLocale()
  const t = getMessages(locale)
  const [view, setView] = useState<ViewMode>("cards")

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey)
      if (saved === "list" || saved === "cards") {
        setView(saved)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  function selectView(next: ViewMode) {
    setView(next)
    try {
      window.localStorage.setItem(storageKey, next)
    } catch {
      // ignore storage errors
    }
  }

  return (
    <section id="posts" className="posts-section" aria-labelledby="posts-heading">
      <div className="section-head section-head--split">
        <h2 id="posts-heading" className="section-title serif">
          <span className="section-title-mark">{t.home.postsHeading}</span>
        </h2>

        <div className="posts-view-toggle" role="group" aria-label={t.home.postsViewAriaLabel}>
          <button
            type="button"
            className={view === "cards" ? "posts-view-btn posts-view-btn-active" : "posts-view-btn"}
            aria-pressed={view === "cards"}
            onClick={() => selectView("cards")}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="1.5" y="2" width="5.2" height="5.2" rx="1" stroke="currentColor" strokeWidth="1.25" />
              <rect x="9.3" y="2" width="5.2" height="5.2" rx="1" stroke="currentColor" strokeWidth="1.25" />
              <rect x="1.5" y="9.2" width="5.2" height="4.8" rx="1" stroke="currentColor" strokeWidth="1.25" />
              <rect x="9.3" y="9.2" width="5.2" height="4.8" rx="1" stroke="currentColor" strokeWidth="1.25" />
            </svg>
            <span>{t.home.postsViewCards}</span>
          </button>
          <button
            type="button"
            className={view === "list" ? "posts-view-btn posts-view-btn-active" : "posts-view-btn"}
            aria-pressed={view === "list"}
            onClick={() => selectView("list")}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M2 3.5H14M2 8H14M2 12.5H14"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
            <span>{t.home.postsViewList}</span>
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="empty-posts">{t.home.postsEmpty}</p>
      ) : view === "cards" ? (
        <ul className="list">
          {items.map((item) => {
            const formattedDate = locale === "en" ? item.dateEn : item.dateZh
            return (
              <li key={item.slug}>
                <a className="card" href={withBase(`/posts/${item.slug}/`)}>
                  <CoverFrame state={item.coverState} src={item.cover} />
                  <p className="card-meta">
                    {item.pinned ? "※ " : ""}
                    {formattedDate}
                  </p>
                  <h3 className="card-title serif">{item.title}</h3>
                  {item.description ? <p className="card-description">{item.description}</p> : null}
                </a>
              </li>
            )
          })}
        </ul>
      ) : (
        <ul className="post-text-list">
          {items.map((item) => {
            const formattedDate = locale === "en" ? item.dateEn : item.dateZh
            return (
              <li key={item.slug} className="post-text-item">
                <a className="post-text-row" href={withBase(`/posts/${item.slug}/`)}>
                  <span className="post-text-date">
                    {item.pinned ? "※ " : ""}
                    {formattedDate}
                  </span>
                  <span className="post-text-main">
                    <span className="post-text-title serif">{item.title}</span>
                    {item.description ? (
                      <span className="post-text-desc">{item.description}</span>
                    ) : null}
                  </span>
                  <span className="post-text-arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
