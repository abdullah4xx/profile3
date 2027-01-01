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


/** Per-page title and description: six pages that share one title read as one page. */
const pageMeta: Record<Locale, Record<string, { title: string; description: string }>> = {
  en: {
    '/1': { title: 'Corridor · Abdullah Mohammed Ahmed', description: 'One corridor, five doors: the work walked through in three dimensions.' },
    '/2': { title: 'Object theatre · Abdullah Mohammed Ahmed', description: 'Each project as an object on a lit stage. Turn it and the facts come with it.' },
    '/3': { title: 'Terrain · Abdullah Mohammed Ahmed', description: 'A year of work as terrain: six peaks, one ridge, scroll to travel.' },
    '/4': { title: 'Type in space · Abdullah Mohammed Ahmed', description: 'His name cut in three dimensions, with the work as letterforms below it.' },
    '/5': { title: 'Point cloud · Abdullah Mohammed Ahmed', description: 'His name drawn in points on a black screen, nothing else in the frame.' },
    '/6': { title: 'The room · Abdullah Mohammed Ahmed', description: 'Five printed sheets hanging in a dark room. Move the camera to read them.' },
  },
  ar: {
    '/1': { title: 'الممر · عبدالله محمد أحمد', description: 'ممر واحد وخمسة أبواب: العمل يُقرأ سيرًا في ثلاثة أبعاد.' },
    '/2': { title: 'مسرح الأشياء · عبدالله محمد أحمد', description: 'كل مشروع شيء على مسرح مضاء، تديره فتأتي الحقائق معه.' },
    '/3': { title: 'التضاريس · عبدالله محمد أحمد', description: 'عام من العمل تضاريس: ست قمم وسلسلة واحدة، مرّر لتسافر.' },
    '/4': { title: 'الحرف في الفضاء · عبدالله محمد أحمد', description: 'اسمه محفور في ثلاثة أبعاد، والعمل حروف تحته.' },
    '/5': { title: 'سحابة النقاط · عبدالله محمد أحمد', description: 'اسمه مرسوم بالنقاط على شاشة سوداء، ولا شيء غيرها في الإطار.' },
    '/6': { title: 'الغرفة · عبدالله محمد أحمد', description: 'خمس أوراق مطبوعة معلقة في غرفة معتمة، حرّك الكاميرا لتقرأها.' },
  },
}

function canonical(href: string): void {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.rel = 'canonical'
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

  const page = pageMeta[locale]?.[path]
  const title = page?.title ?? copy.title
  const description = page?.description ?? copy.description

  document.title = title
  tag('name', 'description').content = description
  tag('property', 'og:title').content = title
  tag('property', 'og:description').content = description
  tag('property', 'og:locale').content = copy.locale

  const english = absolute(localePath('en', path))
  const arabic = absolute(localePath('ar', path))

  const self = locale === 'ar' ? arabic : english
  tag('property', 'og:url').content = self
  canonical(self)
  alternate('en', english)
  alternate('ar', arabic)
  alternate('x-default', english)
}
