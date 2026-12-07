"use client"

import { usePathname, useRouter } from "next/navigation"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import {
  defaultLocale,
  localeCookieName,
  localeStorageKey,
  normalizeLocale,
  type Locale,
} from "@/lib/i18n"

const listeners = new Set<() => void>()
let clientLocale: Locale = defaultLocale
let hasClientOverride = false

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function readStoredLocale(): Locale | null {
  if (typeof document !== "undefined") {
    const cookieEntry = document.cookie
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith(`${localeCookieName}=`))
    if (cookieEntry) {
      const value = cookieEntry.slice(localeCookieName.length + 1)
      if (value === "zh" || value === "en") return value
    }
  }
  if (typeof localStorage !== "undefined") {
    try {
      const stored = localStorage.getItem(localeStorageKey)
      if (stored === "zh" || stored === "en") return stored
    } catch {
      // Ignore storage access failures.
    }
  }
  return null
}

function persistLocale(next: Locale) {
  clientLocale = next
  hasClientOverride = true
  if (typeof document !== "undefined") {
    document.documentElement.lang = next === "en" ? "en" : "zh-CN"
    document.documentElement.dataset.locale = next
    document.cookie = `${localeCookieName}=${next}; path=/; max-age=31536000; samesite=lax`
  }
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(localeStorageKey, next)
    } catch {
      // Ignore storage access failures in private contexts.
    }
  }
  emitChange()
}

export function resetClientLocaleForTest(locale: Locale = defaultLocale) {
  clientLocale = locale
  hasClientOverride = false
  emitChange()
}

interface LocaleContextValue {
  initialLocale: Locale
  setLocale: (next: Locale) => void
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale
  children: ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()

  const setLocale = useCallback(
    (next: Locale) => {
      persistLocale(next)
      if (pathname?.includes("/books")) {
        router.refresh()
      }
    },
    [pathname, router],
  )

  useEffect(() => {
    if (!hasClientOverride) {
      const resolved = readStoredLocale() ?? initialLocale
      clientLocale = resolved
      hasClientOverride = resolved !== initialLocale
      document.documentElement.lang = resolved === "en" ? "en" : "zh-CN"
      document.documentElement.dataset.locale = resolved
      emitChange()
    }
  }, [initialLocale])

  return (
    <LocaleContext.Provider value={{ initialLocale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  )
}

export function useLocale(): Locale {
  const ctx = useContext(LocaleContext)
  const fallbackInitial = ctx?.initialLocale ?? defaultLocale

  return useSyncExternalStore(
    subscribe,
    () => (hasClientOverride ? clientLocale : fallbackInitial),
    () => fallbackInitial,
  )
}

export function useSetLocale(): (next: Locale) => void {
  const ctx = useContext(LocaleContext)
  return useCallback(
    (next: Locale) => {
      const normalized = normalizeLocale(next)
      if (ctx) {
        ctx.setLocale(normalized)
      } else {
        persistLocale(normalized)
      }
    },
    [ctx],
  )
}
