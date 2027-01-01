import { useEffect, useRef, useState } from 'react'
import Stage from '../../three/Stage'
import { useI18n } from '../../i18n'
import { projects } from '../../sections/work/projects'
import Scene from './Scene'
import { copy } from './copy'
import './p2.css'

/** The five highlights, in the order the page tells them. */
const byId = (id: string) => projects.find((p) => p.id === id)

export default function P2() {
  const { locale, n } = useI18n()
  const c = copy[locale] ?? copy.en
  const [active, setActive] = useState(0)
  const sections = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const narrow = window.innerWidth <= 860
      const line = window.innerHeight * (narrow ? 0.78 : 0.52)
      let next = 0
      for (let i = 0; i < sections.current.length; i++) {
        const el = sections.current[i]
        if (el && el.getBoundingClientRect().top <= line) next = i
      }
      setActive(next)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="p2">
      <div className="p2__stage" aria-hidden="true">
        <Stage className="p2__canvas">
          <Scene form={active} />
        </Stage>

        <div className="p2__hud">
          <span className="p2__num">{n(String(active).padStart(2, '0'))}</span>
          <span className="p2__obj">{c.objects[active]}</span>
        </div>

        <ol className="p2__rail">
          {c.objects.map((o, i) => (
            <li key={o} className={i === active ? 'is-on' : undefined} />
          ))}
        </ol>
      </div>

      <div className="p2__text">
        <section
          className="p2__intro"
          ref={(el) => {
            sections.current[0] = el
          }}
        >
          <p className="p2__kicker">{c.kicker}</p>
          <h1 className="p2__title">{c.title}</h1>
          <p className="p2__hint">{c.hint}</p>
        </section>

        {c.chapters.map((ch, i) => {
          const p = byId(ch.id)
          const on = active === i + 1
          return (
            <section
              key={ch.id}
              className={'p2__chapter' + (on ? ' is-on' : '')}
              ref={(el) => {
                sections.current[i + 1] = el
              }}
            >
              <p className="p2__meta">
                <span className="p2__num">{n(String(i + 1).padStart(2, '0'))}</span>
                <span className="p2__obj">{c.objects[i + 1]}</span>
              </p>
              <h2 className="p2__name">
                {p ? (
                  <a href={p.repo} target="_blank" rel="noreferrer noopener">
                    {p.name}
                  </a>
                ) : (
                  ch.id
                )}
              </h2>
              <p className="p2__line">{ch.line}</p>
              {p?.stack ? <p className="p2__stack">{p.stack}</p> : null}
            </section>
          )
        })}

        <section
          className="p2__end"
          ref={(el) => {
            sections.current[c.chapters.length + 1] = el
          }}
        >
          <a className="p2__endlink" href={c.endLink} target="_blank" rel="noreferrer noopener">
            {c.end}
          </a>
        </section>
      </div>
    </div>
  )
}
