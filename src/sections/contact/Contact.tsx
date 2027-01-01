import { useEffect, useRef, useState } from 'react'
import type { Locale } from '../../lib/router'
import { useLocation } from '../../lib/router'
import { useI18n } from '../../i18n'
import { SITE } from '../../seo/site'
import Seo from '../../seo/Seo'
import NotFound from './NotFound'
import { contactCopy } from './copy'

/** Routes other slices own. A path outside these and the root is a 404. */
const KNOWN = ['/case', '/work', '/about', '/contact', '/lab', '/palette']

function isKnown(path: string): boolean {
  if (path === '/') return true
  return KNOWN.some((p) => path === p || path.startsWith(`${p}/`))
}

function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text)
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  try {
    document.execCommand('copy')
  } finally {
    document.body.removeChild(field)
  }
  return Promise.resolve()
}

export default function Contact() {
  const { t, locale } = useI18n()
  const { path } = useLocation()
  const copy = contactCopy[locale]

  const [clock, setClock] = useState('')
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    const tick = () =>
      setClock(
        new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Africa/Cairo',
        }).format(new Date()),
      )
    tick()
    const id = window.setInterval(tick, 30000)
    return () => window.clearInterval(id)
  }, [locale])

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  if (!isKnown(path)) return <NotFound locale={locale as Locale} />

  const onCopy = () => {
    void writeClipboard(SITE.handle)
    setCopied(true)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2400)
  }

  return (
    <section className="contact section" id="contact" aria-labelledby="contact-title">
      <Seo locale={locale as Locale} />
      <div className="wrap">
        <div className="section-head">
          <h2 id="contact-title">{t('contact.title')}</h2>
          <span className="count">03</span>
        </div>

        <div className="contact__grid">
          <p className="contact__lead reveal">{copy.lead}</p>

          <ul className="contact__routes reveal">
            {copy.routes.map((route) => (
              <li key={route.href}>
                <a
                  className="contact__row"
                  href={route.href}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <span className="contact__label mono">{route.label}</span>
                  <span className="contact__value" dir="ltr">
                    {route.value}
                  </span>
                  <span className="contact__note mono">{route.note}</span>
                  <span className="contact__arrow" aria-hidden="true">
                    &#8599;
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="contact__foot reveal">
            <button
              type="button"
              className="contact__copy"
              onClick={onCopy}
              aria-label={`${copy.copy}: ${SITE.handle}`}
            >
              <span className="contact__copy-key mono" aria-hidden="true">
                {copied ? copy.copied : copy.copy}
              </span>
              <span className="contact__copy-value" dir="ltr">
                {SITE.handle}
              </span>
            </button>
            <p className="contact__meta mono">
              <span>{copy.place}</span>
              <span className="contact__dot" aria-hidden="true" />
              <time dateTime={new Date().toISOString()}>{clock}</time>
            </p>
            <a className="contact__top mono" href="#main">
              {copy.top}
              <span aria-hidden="true">&#8593;</span>
            </a>
          </div>

          <p className="contact__status" role="status" aria-live="polite">
            {copied ? copy.copiedNote : ''}
          </p>
        </div>
      </div>
    </section>
  )
}
