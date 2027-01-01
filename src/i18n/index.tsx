import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  type ReactNode,
} from 'react'
import en, { type EnKey } from '../locales/en'
import ar from '../locales/ar'
import type { Locale } from '../lib/router'
import { localePath, parseLocation } from '../lib/router'
import { rememberedLocale, rememberLocale } from './memory'
import { syncHead } from './head'
import '../styles/rtl.css'

/** Literal English keys, for tables that must name a string. */
export type Key = EnKey

export type Vars = Record<string, string | number>

const dictionaries: Record<Locale, Record<string, string>> = { en, ar }

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

/** 2027 -> ٢٠٢٧ in Arabic. Digits inside a sentence follow the language. */
export function toLocaleDigits(value: number | string, locale: Locale): string {
  const text = String(value)
  if (locale !== 'ar') return text
  return text.replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)])
}

type PluralForm = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other'

/** CLDR plural category. Arabic has six; English has two. */
function pluralForm(count: number, locale: Locale): PluralForm {
  if (locale !== 'ar') return count === 1 ? 'one' : 'other'
  const n = Math.abs(count)
  if (!Number.isInteger(n)) return 'other'
  if (n === 0) return 'zero'
  if (n === 1) return 'one'
  if (n === 2) return 'two'
  const rest = n % 100
  if (rest >= 3 && rest <= 10) return 'few'
  if (rest >= 11 && rest <= 99) return 'many'
  return 'other'
}

function fill(template: string, vars?: Vars): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in vars ? String(vars[name]) : whole,
  )
}

export type I18n = {
  locale: Locale
  dir: 'ltr' | 'rtl'
  isRtl: boolean
  /** Look up a key. Missing Arabic falls back to English, then to the key. */
  t: (key: string, vars?: Vars) => string
  /** A number in the locale's digits: n(6) -> '٦'. */
  n: (value: number | string) => string
  /** Counted noun with the right plural form: plural('work.count', 6). */
  plural: (base: string, count: number) => string
}

function translator(locale: Locale): I18n {
  const dict = dictionaries[locale] ?? en
  const isRtl = locale === 'ar'

  const t = (key: string, vars?: Vars) => fill(dict[key] ?? en[key] ?? key, vars)
  const n = (value: number | string) => toLocaleDigits(value, locale)

  const plural = (base: string, count: number) => {
    const form = pluralForm(count, locale)
    const template = dict[`${base}.${form}`] ?? dict[`${base}.other`] ?? en[`${base}.other`] ?? String(count)
    return fill(template, { n: toLocaleDigits(count, locale) })
  }

  return { locale, dir: isRtl ? 'rtl' : 'ltr', isRtl, t, n, plural }
}

const Ctx = createContext<I18n>(translator('en'))

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo(() => translator(locale), [locale])

  // Before the first paint: <html lang dir>, title, description, hreflang.
  useLayoutEffect(() => {
    syncHead(locale, parseLocation().path)
    rememberLocale(locale)
  }, [locale])

  // Later client-side navigation can change the route without changing locale.
  useEffect(() => {
    const sync = () => syncHead(locale, parseLocation().path)
    window.addEventListener('popstate', sync)
    window.addEventListener('app:navigate', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('app:navigate', sync)
    }
  }, [locale])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)

/* ---------------------------------------------------------------------------
   Boot, at module load, before React renders and before the first paint.
   Two jobs: record the language a link points at (so following "English" from
   /ar is never undone by the memory), and send a bare visit to the root to the
   remembered language instead of flashing English first.
   --------------------------------------------------------------------------- */

document.addEventListener(
  'click',
  (event) => {
    const link = (event.target as Element | null)?.closest?.('a[hreflang]')
    const target = link?.getAttribute('hreflang')
    if (target === 'ar' || target === 'en') rememberLocale(target)
  },
  true,
)

const boot = parseLocation()
const atRoot = window.location.pathname.replace(/\/+$/, '') === ''

if (atRoot && rememberedLocale() === 'ar') {
  window.history.replaceState({}, '', localePath('ar', '/') + window.location.hash)
  syncHead('ar', '/')
  rememberLocale('ar')
} else {
  syncHead(boot.locale, boot.path)
}
