import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n'
import { projects } from '../../sections/work/projects'
import './b.css'

const strip = ['Kotlin', 'Compose', 'TypeScript', 'React', 'Python', 'Linux', 'Cloudflare', 'MCP']

export default function B() {
  const { t, locale } = useI18n()
  const [y, setY] = useState(0)

  useEffect(() => {
    const on = () => setY(window.scrollY)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <div className="b">
      <header className="b__bar">
        <span>Abdullah Mohammed Ahmed</span>
        <span>{t('hero.role')}</span>
        <span>{t('hero.place')}</span>
      </header>

      <section className="b__hero">
        <div className="b__rules" aria-hidden="true" />
        <p className="b__kick">{t('hero.eyebrow')}</p>
        <h1 className="b__title">
          <span>Abdullah</span>
          <span>Mohammed</span>
          <span className="b__title-i">Ahmed</span>
        </h1>
        <p className="b__claim">{t('hero.claim')}</p>
      </section>

      <div className="b__marquee" aria-hidden="true">
        <div className="b__track" style={{ transform: `translateX(${-y * 0.35}px)` }}>
          {[...strip, ...strip, ...strip].map((w, i) => (
            <span key={`${w}-${i}`}>{w}</span>
          ))}
        </div>
      </div>

      <section className="b__work">
        <h2 className="b__h2">{t('work.title')}</h2>
        <ol className="b__list">
          {projects.map((p, i) => (
            <li key={p.name}>
              <a className="b__row" href={p.href} target="_blank" rel="noreferrer noopener">
                <span className="b__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="b__name">{p.name}</span>
                <span className="b__desc">{locale === 'ar' ? p.descAr : p.desc}</span>
                <span className="b__lang">{p.lang}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="b__foot">
        <p className="b__statement">I write the plan. Agents take the slices. I keep the taste and the last merge.</p>
        <a className="b__mail" href="https://github.com/abdullah4xx" target="_blank" rel="noreferrer noopener">
          github.com/abdullah4xx
        </a>
      </section>
    </div>
  )
}
