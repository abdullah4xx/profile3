import type { Locale } from '../lib/router'
import { localePath } from '../lib/router'
import { enMeta } from '../locales/en'
import { arMeta } from '../locales/ar'

/**
 * Keeps the document itself in the current language: <html lang dir>, the
 * title, the description, and the hreflang pair. Called before the first paint
 * (module boot) and again on every locale or route change, so a shared link
 * shows the right title even before React has settled.
 */
const copies: Record<Locale, { title: string; description: string; locale: string }> = {
  en: enMeta,
  ar: arMeta,
}

function tag(attribute: 'name' | 'property', key: string): HTMLMetaElement {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.append(element)
  }
  return element
}

function alternate(hreflang: string, href: string): void {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hreflang}"]`)
  if (!element) {
    element = document.createElement('link')
    element.rel = 'alternate'
    element.hreflang = hreflang
    document.head.append(element)
  }
  element.href = href
}

/** A static host can serve /ar/index.html; the language pair should still read /ar. */
function route(path: string): string {
  const clean = path.replace(/\/index\.html$/, '')
  return clean === '' ? '/' : clean
}

function absolute(path: string): string {
  return new URL(path, window.location.origin).href
}

export function syncHead(locale: Locale, rawPath: string): void {
  const path = route(rawPath)
  const copy = copies[locale] ?? copies.en
  const root = document.documentElement

  root.lang = locale
  root.dir = locale === 'ar' ? 'rtl' : 'ltr'

  document.title = copy.title
  tag('name', 'description').content = copy.description
  tag('property', 'og:title').content = copy.title
  tag('property', 'og:description').content = copy.description
  tag('property', 'og:locale').content = copy.locale

  const english = absolute(localePath('en', path))
  const arabic = absolute(localePath('ar', path))

  tag('property', 'og:url').content = locale === 'ar' ? arabic : english
  alternate('en', english)
  alternate('ar', arabic)
  alternate('x-default', english)
}
