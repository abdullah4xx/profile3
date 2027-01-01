/**
 * Page 1 — the corridor. The page and text half.
 *
 * The camera and the slabs belong to ./scene.tsx (another agent). This file
 * owns everything a person reads and touches: the scroll that drives the
 * travel, the keyboard, the reduced-motion path, the five project lines and the
 * index that walks them.
 *
 * Scroll model: the flow below is the scroll container, one full viewport per
 * step (entrance, five slabs, exit). Its scroll position becomes `progress`
 * (0 at the entrance, 1 at the exit) and the slab nearest the middle of the
 * screen becomes `active`. Both are handed to <Scene> inside the shared Stage.
 */
import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react'
import Stage from '../../three/Stage'
import { useI18n } from '../../i18n'
import { localePath } from '../../lib/router'
import { copy, slabs } from './copy'
import './styles.css'

type SceneProps = { progress: number; active: number }
type SceneModule = { Scene?: ComponentType<SceneProps>; default?: ComponentType<SceneProps> }

/**
 * The scene file lands in parallel with this one. A static import would make
 * this branch unbuildable until it does, so the module is resolved through the
 * bundle: absent today, picked up the moment scene.tsx exists.
 */
const sceneModules = import.meta.glob<SceneModule>(['./scene.tsx', './Scene.tsx'], { eager: true })
const Scene: ComponentType<SceneProps> | null =
  Object.values(sceneModules)
    .map((mod) => mod.Scene ?? mod.default)
    .find((component): component is ComponentType<SceneProps> => Boolean(component)) ?? null

const pad = (value: number) => String(value).padStart(2, '0')

/**
 * The canvas is the most expensive thing on this page. Phones get a lower cap
 * than the shared Stage default; the corridor is soft-edged, so it costs little.
 */
const DPR = typeof window !== 'undefined' && window.innerWidth < 720 ? 1.25 : 1.5

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(query.matches)
    const onChange = () => setReduced(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export default function P1() {
  const { locale, t, n } = useI18n()
  const reduced = useReducedMotion()
  const reducedRef = useRef(reduced)
  reducedRef.current = reduced

  const flow = useRef<HTMLDivElement | null>(null)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(0)

  const target = useRef(0)
  const shown = useRef(0)

  useEffect(() => {
    const el = flow.current
    if (!el) return
    let frame = 0

    /** Where the flow is now, and which slab is closest to the middle. */
    const measure = () => {
      const travel = document.documentElement.scrollHeight - window.innerHeight
      target.current = travel > 0 ? Math.min(1, Math.max(0, window.scrollY / travel)) : 0

      const nodes = el.querySelectorAll<HTMLElement>('[data-slab]')
      let nearest = 0
      let distance = Infinity
      nodes.forEach((node, index) => {
        const box = node.getBoundingClientRect()
        const gap = Math.abs(box.top + box.height * 0.5 - window.innerHeight * 0.5)
        if (gap < distance) {
          distance = gap
          nearest = index
        }
      })
      setActive(nearest)
    }

    /** Ease towards the target, then stop. Nothing runs once it has arrived. */
    const loop = () => {
      const goal = target.current
      const ease = reducedRef.current ? 1 : 0.16
      shown.current =
        Math.abs(goal - shown.current) < 0.0005
          ? goal
          : shown.current + (goal - shown.current) * ease
      const value = shown.current
      setProgress((prev) => (Math.abs(prev - value) < 0.00015 ? prev : value))
      if (Math.abs(goal - value) < 0.0005) {
        frame = 0
        return
      }
      frame = requestAnimationFrame(loop)
    }

    const onScroll = () => {
      measure()
      if (document.hidden || frame) return
      frame = requestAnimationFrame(loop)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    measure()
    shown.current = target.current
    setProgress(target.current)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  /** Jump to step `index`: 0 is the entrance, 1 to 5 the slabs, 6 the exit. */
  const goTo = (index: number) => {
    const el = flow.current
    if (!el) return
    const steps = el.querySelectorAll<HTMLElement>('[data-step]')
    const node = steps[Math.min(steps.length - 1, Math.max(0, index))]
    if (!node) return
    window.scrollTo({
      top: node.getBoundingClientRect().top + window.scrollY,
      behavior: reducedRef.current ? 'auto' : 'smooth',
    })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const el = flow.current
    if (!el) return
    const steps = Array.from(el.querySelectorAll<HTMLElement>('[data-step]'))
    if (!steps.length) return
    const here = steps.reduce(
      (best, node, index) =>
        Math.abs(node.getBoundingClientRect().top) < Math.abs(steps[best].getBoundingClientRect().top)
          ? index
          : best,
      0,
    )
    const key = event.key
    if (key === 'ArrowDown' || key === 'PageDown') {
      event.preventDefault()
      goTo(here + 1)
    } else if (key === 'ArrowUp' || key === 'PageUp') {
      event.preventDefault()
      goTo(here - 1)
    } else if (key === 'Home') {
      event.preventDefault()
      goTo(0)
    } else if (key === 'End') {
      event.preventDefault()
      goTo(steps.length - 1)
    }
  }

  const other = locale === 'ar' ? 'en' : 'ar'
  const total = n(pad(slabs.length))

  return (
    <div className="p1">
      <Stage className="p1__stage" maxDpr={DPR}>
        {Scene ? <Scene progress={progress} active={active} /> : null}
      </Stage>

      <header className="p1__head">
        <a className="p1__mark mono" href={localePath(locale, '/')}>
          {copy.eyebrow[locale]}
        </a>
        <div className="p1__meta">
          <a
            className="p1__lang mono"
            href={localePath(other, '/1')}
            hrefLang={other}
            aria-label={t('locale.label')}
          >
            {t('locale.switch')}
          </a>
        </div>
      </header>

      <nav className="p1__rail" aria-label={copy.rail[locale]}>
        {slabs.map((slab, index) => (
          <a
            key={slab.project.id}
            className={'p1__tick' + (index === active ? ' is-on' : '')}
            href={'#slab-' + (index + 1)}
            aria-current={index === active ? 'true' : undefined}
            aria-label={slab.project.name}
            onClick={(event) => {
              event.preventDefault()
              goTo(index + 1)
            }}
          >
            <span className="p1__tick-line" />
          </a>
        ))}
      </nav>

      <div
        className="p1__flow"
        ref={flow}
        onKeyDown={onKeyDown}
        tabIndex={0}
        role="region"
        aria-label={copy.title[locale]}
      >
        <section className="p1__step" data-step>
          <div className="p1__panel">
            <h1 className="p1__title">{copy.title[locale]}</h1>
            <p className="p1__hint mono">
              {t('hero.scroll')}
              <span aria-hidden="true">↓</span>
            </p>
          </div>
        </section>

        {slabs.map((slab, index) => (
          <section
            className="p1__step"
            data-step
            data-slab={index}
            key={slab.project.id}
            id={'slab-' + (index + 1)}
            aria-labelledby={'slab-' + (index + 1) + '-name'}
          >
            <div className="p1__panel">
              <p className="p1__count mono">
                {n(pad(index + 1))} / {total}
              </p>
              <h2 className="p1__name" id={'slab-' + (index + 1) + '-name'}>
                {slab.project.name}
              </h2>
              <p className="p1__line">{slab.line[locale]}</p>
              <a
                className="p1__link mono"
                href={slab.project.href ?? slab.project.repo}
                target="_blank"
                rel="noreferrer noopener"
              >
                {slab.project.href ? t('work.visit') : t('ui.repo')}
                <span className="p1__arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </section>
        ))}

        <section className="p1__step" data-step>
          <div className="p1__panel">
            <h2 className="p1__title p1__title--end">{copy.endTitle[locale]}</h2>
            <p className="p1__line">{copy.endLead[locale]}</p>
            <a
              className="p1__link mono"
              href="https://github.com/abdullah4xx"
              target="_blank"
              rel="noreferrer noopener"
            >
              github.com/abdullah4xx
              <span className="p1__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <a className="p1__back mono" href={localePath(locale, '/')}>
              {copy.back[locale]}
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
