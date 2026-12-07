"use client"

import { useLocale } from "@/components/locale-provider"
import { authClient } from "@/lib/auth-client"
import { isBooksEnabled } from "@/lib/features"
import { getMessages } from "@/lib/i18n"
import { withBase } from "@/lib/site"

export function HeaderAuth() {
  const booksEnabled = isBooksEnabled()
  const { data: session, isPending } = authClient.useSession()
  const locale = useLocale()
  const t = getMessages(locale)

  if (!booksEnabled || isPending) {
    return null
  }

  if (session?.user) {
    const label = session.user.name || session.user.email
    return (
      <div className="header-auth">
        <button
          type="button"
          className="nav-link header-user-trigger"
          title={session.user.email}
          aria-haspopup="menu"
        >
          <span className="header-user-name">{label}</span>
        </button>
        <div className="header-user-menu" role="menu">
          <div className="header-user-menu-panel">
            <button
              type="button"
              role="menuitem"
              className="header-user-signout"
              onClick={async () => {
                await authClient.signOut()
                window.location.reload()
              }}
            >
              {t.auth.signOut}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <a className="nav-link" href={withBase("/sign-in/")}>
      {t.auth.signIn}
    </a>
  )
}
