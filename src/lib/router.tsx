import { useEffect, useState } from 'react'

export type Locale = 'en' | 'ar'

export type Location = { locale: Locale; path: string }

export function parseLocation(): Location {
  const raw = window.location.pathname.replace(/\/+$/, '')
  const segs = raw.split('/').filter(Boolean)
  const locale: Locale = segs[0] === 'ar' ? 'ar' : 'en'
  const rest = locale === 'ar' ? segs.slice(1) : segs
  const path = '/' + rest.join('/')
  return { locale, path: path === '/' ? '/' : path }
}

export function useLocation(): Location {
  const [loc, setLoc] = useState<Location>(parseLocation)
  useEffect(() => {
    const onChange = () => setLoc(parseLocation())
    window.addEventListener('popstate', onChange)
    window.addEventListener('app:navigate', onChange)
    return () => {
      window.removeEventListener('popstate', onChange)
      window.removeEventListener('app:navigate', onChange)
    }
  }, [])
  return loc
}

export function navigate(to: string) {
  if (to === window.location.pathname + window.location.search) return
  window.history.pushState({}, '', to)
  window.dispatchEvent(new Event('app:navigate'))
  window.scrollTo({ top: 0, behavior: 'auto' })
}

/** Same page, other language. Keeps the route so a slice can add deep links. */
export function localePath(locale: Locale, path: string) {
  const clean = path === '/' ? '' : path
  return locale === 'ar' ? `/ar${clean}` : clean || '/'
}
