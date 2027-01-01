import { useEffect } from 'react'
import type { Locale } from '../lib/router'
import { SITE, absolute, localeUrl } from './site'
import { seoCopy } from './copy'
import { profileGraph } from './schema'

/**
 * Head metadata, written once per locale.
 *
 * index.html carries the static tags a crawler without JavaScript can read; this
 * keeps them correct for the language actually on screen, and adds noindex on
 * pages that should not be indexed.
 */
export default function Seo({ locale, noindex = false }: { locale: Locale; noindex?: boolean }) {
  useEffect(() => {
    const copy = seoCopy[locale]
    const image = absolute(copy.image)
    const canonical = noindex ? SITE.origin + window.location.pathname : localeUrl(locale)

    const meta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    const link = (rel: string, href: string, hreflang?: string) => {
      const selector = hreflang
        ? `link[rel="${rel}"][hreflang="${hreflang}"]`
        : `link[rel="${rel}"]:not([hreflang])`
      let el = document.head.querySelector<HTMLLinkElement>(selector)
      if (!el) {
        el = document.createElement('link')
        el.setAttribute('rel', rel)
        if (hreflang) el.setAttribute('hreflang', hreflang)
        document.head.appendChild(el)
      }
      el.setAttribute('href', href)
    }

    document.title = copy.title
    meta('name', 'description', copy.description)
    meta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')

    link('canonical', canonical)
    link('alternate', localeUrl('en'), 'en')
    link('alternate', localeUrl('ar'), 'ar')
    link('alternate', localeUrl('en'), 'x-default')

    meta('property', 'og:type', 'website')
    meta('property', 'og:site_name', SITE.name)
    meta('property', 'og:title', copy.title)
    meta('property', 'og:description', copy.description)
    meta('property', 'og:url', canonical)
    meta('property', 'og:image', image)
    meta('property', 'og:image:width', '1200')
    meta('property', 'og:image:height', '630')
    meta('property', 'og:image:type', 'image/png')
    meta('property', 'og:image:alt', copy.imageAlt)
    meta('property', 'og:locale', copy.ogLocale)
    meta('property', 'og:locale:alternate', copy.ogLocaleAlt)

    meta('name', 'twitter:card', 'summary_large_image')
    meta('name', 'twitter:title', copy.title)
    meta('name', 'twitter:description', copy.description)
    meta('name', 'twitter:image', image)
    meta('name', 'twitter:image:alt', copy.imageAlt)

    const id = 'ld-profile3'
    let script = document.getElementById(id) as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = id
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(profileGraph(locale, image))
  }, [locale, noindex])

  return null
}
