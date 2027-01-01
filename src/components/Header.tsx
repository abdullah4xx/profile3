import { useEffect, useRef, useState } from 'react'
import type { Locale } from '../lib/router'
import { localePath } from '../lib/router'
import { useI18n } from '../i18n'

export default function Header({ locale, path }: { locale: Locale; path: string }) {
  const { t } = useI18n()
  const [clock, setClock] = useState('')
  const [stuck, setStuck] = useState(false)
  const bar = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const tick = () => {
      const time = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Africa/Cairo',
      }).format(new Date())
      setClock(time)
    }
    tick()
    const id = window.setInterval(tick, 20000)
    return () => window.clearInterval(id)
  }, [locale])

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        setStuck(window.scrollY > 20)
        const span = document.documentElement.scrollHeight - window.innerHeight
        if (bar.current) bar.current.style.transform = `scaleX(${span > 0 ? Math.min(1, window.scrollY / span) : 0})`
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const other: Locale = locale === 'ar' ? 'en' : 'ar'

  return (
    <header className={`hdr${stuck ? ' is-stuck' : ''}`}>
      <div className="hdr__inner wrap">
        <a className="hdr__mark" href={localePath(locale, '/')} aria-label={t('footer.name')}>
          <span className="hdr__glyph" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 20 L12 4 L20 20" strokeLinejoin="round" strokeLinecap="round" />
              <path d="M7.6 14.4 H16.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="hdr__mark-text">
            <span>Abdullah</span>
            <span className="hdr__mark-sub">Mohammed Ahmed</span>
          </span>
        </a>

        <nav className="hdr__nav" aria-label="Sections">
          <a href="#work">
            <span className="hdr__num">01</span>
            {t('nav.work')}
          </a>
          <a href="#about">
            <span className="hdr__num">02</span>
            {t('nav.about')}
          </a>
          <a href="#contact">
            <span className="hdr__num">03</span>
            {t('nav.contact')}
          </a>
        </nav>

        <div className="hdr__end">
          <span className="hdr__clock mono" aria-hidden="true">
            {clock}
          </span>
          <a className="hdr__lang mono" href={localePath(other, path)} hrefLang={other} aria-label={t('locale.label')}>
            {t('locale.switch')}
          </a>
        </div>
      </div>
      <span className="hdr__progress" ref={bar} aria-hidden="true" />
    </header>
  )
}
