import { createContext, useContext, type ReactNode } from 'react'
import en from '../locales/en'
import ar from '../locales/ar'
import type { Locale } from '../lib/router'

const dictionaries: Record<Locale, Record<string, string>> = { en, ar }

export type Key = keyof typeof en

type I18n = { locale: Locale; dir: 'ltr' | 'rtl'; t: (key: Key) => string }

const Ctx = createContext<I18n>({ locale: 'en', dir: 'ltr', t: (k) => en[k] ?? String(k) })

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const dict = dictionaries[locale] ?? en
  const t = (key: Key) => dict[key] ?? en[key] ?? String(key)
  return <Ctx.Provider value={{ locale, dir: locale === 'ar' ? 'rtl' : 'ltr', t }}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)
