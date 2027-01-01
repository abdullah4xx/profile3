import type { Locale } from '../lib/router'

/**
 * The language the reader chose last, kept in localStorage so it survives a
 * reload and the next visit. The URL stays the source of truth: `/` is English,
 * `/ar` is Arabic. This is only used to resolve the bare root, and it is
 * written both when a language link is followed and whenever a locale renders.
 */
const STORE = 'profile3.locale'

export function rememberedLocale(): Locale | null {
  try {
    const value = window.localStorage.getItem(STORE)
    return value === 'ar' || value === 'en' ? value : null
  } catch {
    return null
  }
}

export function rememberLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(STORE, locale)
  } catch {
    /* private mode or a full quota: the URL still carries the language */
  }
}
