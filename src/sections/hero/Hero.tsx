import { useEffect, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n'
import HalftoneField from './HalftoneField'

type LineProps = {
  text: string
  start: number
  split: boolean
  alt?: boolean
}

/** One line of the name. Latin is set glyph by glyph so the line can rise in order;
 *  Arabic is set whole, because splitting a joined script breaks its shaping. */
function Line({ text, start, split, alt = false }: LineProps) {
  const className = alt ? 'hero__line hero__line--alt' : 'hero__line'

  if (!split) {
    return (
      <span className={className}>
        <span className="hero__word" style={{ '--i': start } as CSSProperties}>
          {text}
        </span>
      </span>
    )
  }

  return (
    <span className={className}>
      {Array.from(text).map((ch, i) =>
        ch === ' ' ? (
          <span className="hero__space" key={`gap-${i}`} aria-hidden="true" />
        ) : (
          <span className="hero__ch" key={i} style={{ '--i': start + i } as CSSProperties}>
            {ch}
          </span>
        ),
      )}
    </span>
  )
}

export default function Hero() {
  const { t, locale } = useI18n()
  const [ready, setReady] = useState(false)
  const [rested, setRested] = useState(false)
  const split = locale === 'en'

  /* Hold the reveal until the display face is in, so the name never plays in a
     fallback serif and then jumps when the real one arrives. */
  useEffect(() => {
    let done = false
    const fire = () => {
      if (done) return
      done = true
      setReady(true)
    }
    const cap = window.setTimeout(fire, 900)
    if (document.fonts) {
      Promise.all([
        document.fonts.load('400 1em "Instrument Serif"'),
        document.fonts.load('italic 400 1em "Instrument Serif"'),
        document.fonts.load('400 1em "Inter Tight"'),
      ])
        .then(fire)
        .catch(fire)
    } else {
      fire()
    }
    return () => window.clearTimeout(cap)
  }, [])

  /* The second beat: if the visitor stays with the page, the plate registers. */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRested(true)
      return
    }
    let timer = 0
    let settled = false

    const rest = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      window.removeEventListener('pointermove', poke)
      window.removeEventListener('scroll', poke)
      window.removeEventListener('keydown', poke)
      setRested(true)
    }

    const poke = () => {
      if (settled) return
      window.clearTimeout(timer)
      timer = window.setTimeout(rest, 2200)
    }

    timer = window.setTimeout(rest, 2600)
    window.addEventListener('pointermove', poke, { passive: true })
    window.addEventListener('scroll', poke, { passive: true })
    window.addEventListener('keydown', poke)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pointermove', poke)
      window.removeEventListener('scroll', poke)
      window.removeEventListener('keydown', poke)
    }
  }, [])

  const className = ['hero', ready ? 'is-ready' : '', rested ? 'is-rested' : ''].filter(Boolean).join(' ')

  return (
    <section className={className} id="top" aria-labelledby="hero-title">
      <HalftoneField rest={rested} />

      <div className="hero__plate wrap" aria-hidden="true">
        <span className="hero__mark hero__mark--a" />
        <span className="hero__mark hero__mark--b" />
        <span className="hero__mark hero__mark--c" />
        <span className="hero__mark hero__mark--d" />
      </div>

      <div className="hero__inner wrap">
        <div className="hero__head">
          <p className="hero__eyebrow">
            <span className="hero__reg" aria-hidden="true" />
            <span className="mono">{t('hero.eyebrow')}</span>
          </p>

          <h1 className="hero__name" id="hero-title" aria-label={`${t('hero.first')} ${t('hero.last')}`}>
            <Line text={t('hero.first')} start={0} split={split} />
            <Line text={t('hero.last')} start={10} split={split} alt />
          </h1>
        </div>

        <div className="hero__lower">
          <p className="hero__claim">{t('hero.claim')}</p>
          <ul className="hero__meta">
            <li className="mono">{t('hero.role')}</li>
            <li className="mono">{t('hero.place')}</li>
            <li className="mono">{t('hero.state')}</li>
          </ul>
        </div>
      </div>

      <div className="hero__foot wrap">
        <span className="mono hero__scroll">{t('hero.scroll')}</span>
        <span className="hero__track" aria-hidden="true">
          <span className="hero__tick" />
        </span>
      </div>
    </section>
  )
}
