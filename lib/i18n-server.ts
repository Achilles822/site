import { cookies } from "next/headers"
import { defaultLocale, localeCookieName, normalizeLocale, type Locale } from "@/lib/i18n"

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies()
    return normalizeLocale(cookieStore.get(localeCookieName)?.value)
  } catch {
    return defaultLocale
  }
}
