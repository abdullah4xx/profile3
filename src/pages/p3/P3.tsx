import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '../../i18n'
import { projects } from '../../sections/work/projects'
import { timelineYear } from '../../data/about'
import Stage from '../../three/Stage'
import Scene, { type Pointer } from './Scene'
import { peaks } from './terrain'
import { copy } from './copy'
import './p3.css'

/**
 * Page 3 — Terrain. The year as ground: six shipped projects, each a peak, the
 * camera gliding down the valley between them as the page scrolls. A peak opens
 * on hover or tap and hands back the project itself.
 */
export default function P3() {
  const { t, n, locale } = useI18n()
  const c = copy[locale]
  const root = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLDivElement | null>(null)
  const progress = useRef(0)
  const pointer = useRef<Pointer>({ x: 0, y: 0, last: 0 })

  const [hover, setHover] = useState<number | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [near, setNear] = useState(0)

  const items = useMemo(
    () => peaks.map((peak) => ({ peak, project: projects.find((p) => p.id === peak.projectId) })),
    [],
  )

  const shown = hover ?? open

  useEffect(() => {
    const el = root.current
    if (!el) return
    const read = () => {
      const max = el.offsetHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      progress.current = p
      el.style.setProperty('--p', p.toFixed(4))
      let best = 0
      let distance = Infinity
      peaks.forEach((peak, i) => {
        const d = Math.abs(peak.t - p)
        if (d < distance) {
          distance = d
          best = i
        }
      })
      setNear((prev) => (prev === best ? prev : best))
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
      pointer.current.last = performance.now()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const travel = (i: number) => {
    const el = root.current
    if (!el) return
    const max = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: peaks[i].t * max, behavior: 'smooth' })
    setOpen(i)
  }

  const current = shown !== null && items[shown]?.project ? items[shown] : null
  const focusIdx = shown ?? near
  const focusItem = items[focusIdx]

  return (
    <div className="p3" ref={root}>
      <div className="p3__stick">
        <Stage className="p3__stage">
          <Scene
            progress={progress}
            pointer={pointer}
            active={shown}
            focus={shown ?? near}
            onHover={setHover}
            onOpen={setOpen}
            label={tag}
          />
        </Stage>

        <div className="p3__ui">
          {/* The peak carries its own name. Scene writes the transform each frame,
              so this only re-renders when the peak under the page changes. */}
          <div className="p3__tag" ref={tag} data-on="0" aria-hidden="true">
            <span className="p3__tag-num mono">{n(String(focusIdx + 1).padStart(2, '0'))}</span>
            <span className="p3__tag-name">{focusItem?.project?.name ?? focusItem?.peak.projectId}</span>
            <span className="p3__tag-year mono">{timelineYear[locale]}</span>
          </div>

          <header className="p3__head">
            <p className="p3__kick mono">{c.kicker}</p>
            <h1 className="p3__title">{c.title}</h1>
            <p className="p3__line">{c.line}</p>
            <p className="p3__hint mono">{c.hint}</p>
          </header>

          <nav className="p3__index" aria-label={c.index}>
            <p className="p3__index-label mono">{c.index}</p>
            <ol>
              {items.map((item, i) => (
                <li key={item.peak.projectId}>
                  <button
                    type="button"
                    className={
                      'p3__item' +
                      (i === shown ? ' is-on' : '') +
                      (i === near && i !== shown ? ' is-near' : '')
                    }
                    onClick={() => travel(i)}
                    onPointerEnter={() => setHover(i)}
                    onPointerLeave={() => setHover(null)}
                    aria-label={item.project?.name ?? item.peak.projectId}
                  >
                    <span className="p3__num">{n(String(i + 1).padStart(2, '0'))}</span>
                    <span className="p3__name">{item.project?.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <aside className={'p3__card' + (current ? ' is-open' : '')} aria-live="polite">
            {current?.project && (
              <>
                <p className="p3__card-k mono">
                  {c.peak} {n(String((shown ?? 0) + 1).padStart(2, '0'))}
                </p>
                <h2 className="p3__card-name">{current.project.name}</h2>
                <p className="p3__card-desc">
                  {locale === 'ar' ? current.project.descAr : current.project.desc}
                </p>
                {current.project.stack && (
                  <p className="p3__card-stack mono">{current.project.stack}</p>
                )}
                <p className="p3__card-links mono">
                  <a href={current.project.repo} target="_blank" rel="noreferrer noopener">
                    {c.repo}
                  </a>
                  {current.project.href && (
                    <a href={current.project.href} target="_blank" rel="noreferrer noopener">
                      {t('ui.visit')}
                    </a>
                  )}
                </p>
              </>
            )}
          </aside>

          <div className="p3__progress" aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </div>
  )
}
