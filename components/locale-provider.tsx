"use client"

import { useRouter } from "next/navigation"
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

  const setLocale = useCallback(
    (next: Locale) => {
      persistLocale(next)
      router.refresh()
    },
    [router],
  )

  useEffect(() => {
    // Sync client store with SSR cookie on mount; if no cookie was present, respect prior localStorage.
    if (!hasClientOverride) {
      let resolved = initialLocale
      try {
        const hasCookie = document.cookie
          .split(";")
          .some((item) => item.trim().startsWith(`${localeCookieName}=`))
        if (!hasCookie) {
          const stored = localStorage.getItem(localeStorageKey)
          if (stored === "zh" || stored === "en") {
            resolved = stored
            if (resolved !== initialLocale) {
              setLocale(resolved)
              return
            }
          }
        }
      } catch {
        // Ignore storage errors.
      }
      clientLocale = resolved
      document.documentElement.lang = resolved === "en" ? "en" : "zh-CN"
      document.documentElement.dataset.locale = resolved
      emitChange()
    }
  }, [initialLocale, setLocale])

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
