"use client"

import { useLocale, useSetLocale } from "@/components/locale-provider"
import { getMessages } from "@/lib/i18n"

export function LocaleToggle() {
  const locale = useLocale()
  const setLocale = useSetLocale()
  const t = getMessages(locale)
  const nextLocale = locale === "zh" ? "en" : "zh"

  return (
    <button
      type="button"
      className="locale-toggle"
      aria-label={t.locale.toggleAriaLabel}
      title={locale === "zh" ? t.locale.switchToEnTitle : t.locale.switchToZhTitle}
      onClick={() => setLocale(nextLocale)}
    >
      <span className={locale === "zh" ? "locale-option locale-option-active" : "locale-option"}>
        中
      </span>
      <span className="locale-sep" aria-hidden="true">
        /
      </span>
      <span className={locale === "en" ? "locale-option locale-option-active" : "locale-option"}>
        EN
      </span>
    </button>
  )
}
