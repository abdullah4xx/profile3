/**
 * Slot 5 — point cloud.
 *
 * Tens of thousands of points hold his name. The pointer pushes them aside and
 * they come back in layers; scrolling lifts the whole field away and the work
 * shows through where it was. All of the motion is in the vertex shader
 * (./PointCloud.tsx); this file is the page around it and the scroll that drives
 * it.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '../../i18n'
import Stage from '../../three/Stage'
import { projects } from '../../sections/work/projects'
import PointCloud from './PointCloud'
import { copy } from './copy'
import type { Line } from './sample'
import './p5.css'

/** Enough to read as dust on a phone, one draw call. */
const BUDGET = 42000

const featured = projects.filter((project) => project.featured).slice(0, 5)

export default function P5() {
  const { locale, t, n } = useI18n()
  const text = copy[locale]
  const root = useRef<HTMLDivElement | null>(null)
  const track = useRef<HTMLDivElement | null>(null)
  const progress = useRef(0)
  const [count, setCount] = useState(BUDGET)
  const [wide, setWide] = useState(() => (typeof window === 'undefined' ? true : window.innerWidth >= 720))
  const [reduced, setReduced] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= 720)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Scroll drives one number: how far the cloud has been cleared.
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const el = track.current
      if (!el) return
      const total = el.offsetHeight - window.innerHeight
      const y = -el.getBoundingClientRect().top
      const value = total > 0 ? Math.min(1, Math.max(0, y / total)) : 0
      progress.current = value
      root.current?.style.setProperty('--p', value.toFixed(4))
      setOpen(value > 0.42)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const first = t('hero.first')
  const last = t('hero.last')

  // Wide screens keep the two-line signature; a phone stacks it, so the name
  // fills the width instead of shrinking to a stripe.
  const lines = useMemo<Line[]>(() => {
    // Aref Ruqaa is thinner than Instrument Serif at the same size, so Arabic
    // takes the bold cut to hold as much ink as the Latin name.
    const weight = locale === 'ar' ? 700 : 400
    // Arabic names are set on one line: a signature, not three labels. It is
    // wider and shorter, so the fit simply scales it down.
    if (locale === 'ar') return [{ text: `${first} ${last}`, size: 200, weight }]
    if (wide) {
      return [
        { text: first, size: 200, weight },
        { text: last, size: 78, weight },
      ]
    }
    return [
      { text: first, size: 200, weight },
      ...last.split(' ').map((word) => ({ text: word, size: 132, weight })),
    ]
  }, [first, last, wide, locale])

  const family =
    locale === 'ar' ? '"Aref Ruqaa", "Noto Naskh Arabic", serif' : '"Instrument Serif", serif'

  return (
    <div className={`p5${open ? ' is-open' : ''}`} ref={root}>
      <h1 className="p5__sr">
        {first} {last}
      </h1>

      <div className="p5__stage" aria-hidden="true">
        <Stage className="p5__canvas">
          <PointCloud
            lines={lines}
            family={family}
            direction={locale === 'ar' ? 'rtl' : 'ltr'}
            budget={locale === 'ar' ? 150000 : BUDGET}
            fill={locale === 'ar' ? { w: 0.94, h: 0.6 } : { w: 0.84, h: 0.3 }}
            progress={progress}
            reduced={reduced}
            onCount={setCount}
          />
        </Stage>
      </div>

      <div className="p5__scroll" ref={track}>
        <div className="p5__panel">
          <header className="p5__bar">
            <p className="mono">
              {n('05')} — {text.label}
            </p>
            <p className="mono">{text.points(n(count))}</p>
          </header>

          <div className="p5__work">
            <h2 className="p5__title">{t('work.title')}</h2>
            <ul>
              {featured.map((project, index) => (
                <li key={project.id}>
                  <a
                    className="p5__row"
                    href={project.href ?? project.repo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="p5__idx mono">{n(String(index + 1).padStart(2, '0'))}</span>
                    <span className="p5__main">
                      <span className="p5__name" dir="ltr">
                        {project.name}
                      </span>
                      {project.stack ? (
                        <span className="p5__stack mono" dir="ltr">
                          {project.stack}
                        </span>
                      ) : null}
                    </span>
                    <span className="p5__open mono">{t('work.visit')}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <footer className="p5__hint">
            <span className="p5__meter" aria-hidden="true">
              <span />
            </span>
            <p className="mono">{text.hint}</p>
          </footer>
        </div>
      </div>
    </div>
  )
}
