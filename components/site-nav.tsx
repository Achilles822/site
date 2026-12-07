"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState, type MouseEvent } from "react"
import { useLocale } from "@/components/locale-provider"
import { isBooksEnabled } from "@/lib/features"
import { getMessages } from "@/lib/i18n"
import { withBase } from "@/lib/site"

type NavKey = "products" | "books" | "posts" | "about"

function isHomePath(pathname: string | null): boolean {
  if (!pathname) return false
  const home = withBase("/")
  return pathname === "/" || pathname === home || pathname === home.replace(/\/$/, "")
}

function resolveActive(pathname: string | null, hash: string): NavKey {
  if (pathname && pathname.includes("/about")) {
    return "about"
  }
  if (pathname && pathname.includes("/books")) {
    return "books"
  }
  if (pathname && pathname.includes("/posts/")) {
    return "posts"
  }
  if (hash === "#posts") {
    return "posts"
  }
  return "products"
}

export function SiteNav() {
  const pathname = usePathname()
  const [hash, setHash] = useState("")
  const locale = useLocale()
  const t = getMessages(locale)

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash)
    syncHash()
    window.addEventListener("hashchange", syncHash)
    return () => window.removeEventListener("hashchange", syncHash)
  }, [pathname])

  const active = resolveActive(pathname, hash)

  function handleSectionClick(event: MouseEvent<HTMLAnchorElement>, sectionId: "products" | "posts") {
    const targetHash = `#${sectionId}`
    setHash(targetHash)
    if (!isHomePath(pathname)) return
    const target = document.getElementById(sectionId)
    if (!target) return
    event.preventDefault()
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, "", targetHash)
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <nav className="site-nav" aria-label={t.nav.ariaLabel}>
      <Link
        className={active === "products" ? "nav-link nav-link-active" : "nav-link"}
        href="/#products"
        onClick={(e) => handleSectionClick(e, "products")}
      >
        {t.nav.products}
      </Link>
      {isBooksEnabled() ? (
        <Link
          className={active === "books" ? "nav-link nav-link-active" : "nav-link"}
          href="/books/"
        >
          {t.nav.books}
        </Link>
      ) : null}
      <Link
        className={active === "posts" ? "nav-link nav-link-active" : "nav-link"}
        href="/#posts"
        onClick={(e) => handleSectionClick(e, "posts")}
      >
        {t.nav.posts}
      </Link>
      <Link
        className={active === "about" ? "nav-link nav-link-active" : "nav-link"}
        href="/about/"
      >
        {t.nav.about}
      </Link>
    </nav>
  )
}
