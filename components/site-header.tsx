import Link from "next/link"
import { HeaderAuth } from "@/components/header-auth"
import { LocaleToggle } from "@/components/locale-toggle"
import { SiteNav } from "@/components/site-nav"
import { ThemeToggle } from "@/components/theme-toggle"
import { isBooksEnabled } from "@/lib/features"
import { siteName } from "@/lib/site"

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link
        className="site-name serif"
        href="/"
        style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 512 512"
          fill="none"
          aria-hidden="true"
          style={{
            borderRadius: "7px",
            flexShrink: 0,
            boxShadow: "0 0 0 1px rgba(128, 128, 128, 0.22)",
          }}
        >
          <rect width="512" height="512" rx="112" fill="#09090B" />
          <circle cx="256" cy="256" r="120" stroke="#FAFAFA" strokeWidth="36" />
          <line
            x1="368"
            y1="144"
            x2="144"
            y2="368"
            stroke="#09090B"
            strokeWidth="64"
            strokeLinecap="round"
          />
          <line
            x1="368"
            y1="144"
            x2="144"
            y2="368"
            stroke="#FAFAFA"
            strokeWidth="36"
            strokeLinecap="round"
          />
        </svg>
        <span>{siteName}</span>
      </Link>
      <div className="header-actions">
        <SiteNav />
        {isBooksEnabled() ? <HeaderAuth /> : null}
        <LocaleToggle />
        <ThemeToggle />
      </div>
    </header>
  )
}
