import { Suspense, useEffect, useRef, useState } from 'react'
import Stage from '../../three/Stage'
import Scene from './Scene'
import { useI18n } from '../../i18n'
import { localePath } from '../../lib/router'
import { cards, strings } from './copy'
import './p4.css'

/**
 * Slot 4: the name in the room.
 *
 * The letters are the site's own Instrument Serif, extruded, and every letter
 * leans away from the pointer on its own. The camera holds a slow arc so the
 * type never turns its back. The five projects are panels in the same space;
 * scrolling pans the row, one panel at a time, and the same five are a plain
 * list underneath for reading, tapping and keyboard focus.
 */
export default function P4() {
  const { locale, t, n } = useI18n()
  const copy = strings(locale)
  const list = cards(locale)

  const progress = useRef(0)
  const index = useRef<HTMLElement | null>(null)
  const hint = useRef<HTMLParagraphElement | null>(null)
  const [live, setLive] = useState(true)

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const top = index.current?.offsetTop ?? window.innerHeight * 3
      const span = Math.max(1, top - window.innerHeight)
      const y = window.scrollY
      progress.current = Math.min(1, Math.max(0, y / span))
      if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - progress.current * 2.6))
      setLive(y < top - 4)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="p4">
      <div className="p4__run" aria-hidden="true">
        <div className="p4__scene">
          {live && (
            <Stage className="p4__stage">
              <Suspense fallback={null}>
                <Scene copy={copy} locale={locale} progress={progress} />
              </Suspense>
            </Stage>
          )}
        </div>
      </div>

      <div className="p4__first">
        <div className="p4__top">
          <p className="mono">{copy.label}</p>
          <a
            className="p4__lang mono"
            href={localePath(locale === 'ar' ? 'en' : 'ar', '/4')}
            hrefLang={locale === 'ar' ? 'en' : 'ar'}
          >
            {t('locale.switch')}
          </a>
        </div>

        {locale === 'ar' && <p className="p4__sign">عبدالله محمد أحمد</p>}

        <p className="p4__hint mono" ref={hint}>
          {copy.hint}
        </p>
      </div>

      <h1 className="p4__name">{copy.name}</h1>

      <section className="p4__index" id="work" ref={index} aria-labelledby="p4-work">
        <div className="wrap">
          <div className="section-head">
            <h2 id="p4-work">{copy.indexTitle}</h2>
          </div>
          <ul className="p4__rows">
            {list.map((card) => (
              <li className="p4__item reveal" key={card.key}>
                <a className="p4__row" href={card.href} target="_blank" rel="noreferrer noopener">
                  <span className="p4__rowi mono">{n(card.index)}</span>
                  <span className="p4__rown">{card.name}</span>
                  <span className="p4__rowl">{card.line}</span>
                  <span className="p4__rowg" aria-hidden="true">
                    &#8599;
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
