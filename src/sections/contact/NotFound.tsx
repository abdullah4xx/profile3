import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Locale } from '../../lib/router'
import { navigate } from '../../lib/router'
import { SITE } from '../../seo/site'
import Seo from '../../seo/Seo'
import { notFoundCopy } from './copy'
import './notfound.css'

/**
 * A 404 that belongs to the site: the host serves the app for any path, so the
 * app answers for the path itself, over the page, and says where to go.
 */
export default function NotFound({ locale }: { locale: Locale }) {
  const copy = notFoundCopy[locale]
  const [host, setHost] = useState<HTMLElement | null>(null)

  useEffect(() => setHost(document.body), [])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const page = (
    <div className="nf">
      <div className="wrap nf__inner">
        <div className="nf__top">
          <span className="mono nf__code">404</span>
          <span className="mono">{copy.label}</span>
        </div>

        <div className="nf__body">
          <h1 className="nf__title">{copy.title}</h1>
          <p className="nf__line">{copy.line}</p>

          <div className="nf__links">
            <a
              className="nf__link"
              href={locale === 'ar' ? '/ar' : '/'}
              onClick={(event) => {
                event.preventDefault()
                navigate(locale === 'ar' ? '/ar' : '/')
              }}
            >
              {copy.home}
              <span aria-hidden="true">&#8594;</span>
            </a>
            <a className="nf__link" href={SITE.github} target="_blank" rel="noreferrer noopener">
              {copy.github}
              <span aria-hidden="true">&#8599;</span>
            </a>
          </div>
        </div>

        <p className="mono nf__foot">{copy.foot}</p>
      </div>
    </div>
  )

  return (
    <>
      <Seo locale={locale} noindex />
      {host ? createPortal(page, host) : null}
    </>
  )
}
