"use client"

import { useState } from "react"
import { useLocale } from "@/components/locale-provider"
import { getMessages } from "@/lib/i18n"
import { withBase } from "@/lib/site"

interface BookCheckoutButtonProps {
  bookSlug: string
  priceLabel: string
  isLoggedIn: boolean
  returnPath: string
}

export function BookCheckoutButton({
  bookSlug,
  priceLabel,
  isLoggedIn,
  returnPath,
}: BookCheckoutButtonProps) {
  const locale = useLocale()
  const t = getMessages(locale).books
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClick = async () => {
    setError(null)
    if (!isLoggedIn) {
      window.location.href = withBase(`/sign-in/?redirect=${encodeURIComponent(returnPath)}`)
      return
    }

    setLoading(true)
    try {
      const res = await fetch(withBase("/api/books/checkout"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookSlug, returnPath }),
      })
      const data = (await res.json()) as {
        url?: string
        alreadyOwned?: boolean
        redirectUrl?: string
        loginRequired?: boolean
        error?: string
      }

      if (data.loginRequired) {
        window.location.href = withBase(`/sign-in/?redirect=${encodeURIComponent(returnPath)}`)
        return
      }
      if (data.alreadyOwned && data.redirectUrl) {
        window.location.href = withBase(data.redirectUrl)
        return
      }
      if (!res.ok || !data.url) {
        setError(data.error || t.checkoutError)
        setLoading(false)
        return
      }

      window.location.href = data.url
    } catch (err) {
      setError(err instanceof Error ? err.message : t.networkError)
      setLoading(false)
    }
  }

  return (
    <div className="book-checkout-wrap">
      <button
        type="button"
        className="site-btn site-btn-solid"
        disabled={loading}
        onClick={handleClick}
      >
        {loading
          ? t.checkoutRedirecting
          : isLoggedIn
            ? t.checkoutBuy(priceLabel)
            : t.checkoutSignInToBuy(priceLabel)}
      </button>
      {error ? <p className="auth-error">{error}</p> : null}
    </div>
  )
}
