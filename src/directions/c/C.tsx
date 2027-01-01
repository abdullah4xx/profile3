import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n'
import { projects } from '../../sections/work/projects'
import './c.css'

export default function C() {
  const { t, locale } = useI18n()
  const [y, setY] = useState(0)

  useEffect(() => {
    const on = () => setY(window.scrollY)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <div className="c">
      <div className="c__ghost" style={{ transform: `translateY(${-y * 0.18}px)` }} aria-hidden="true">
        ABDULLAH ABDULLAH ABDULLAH ABDULLAH
      </div>

      <header className="c__bar">
        <span className="c__dot" aria-hidden="true" />
        <span>{t('hero.role')}</span>
        <span className="c__spacer" />
        <span>{t('hero.place')}</span>
      </header>

      <section className="c__hero">
        <h1 className="c__name">
          <span>Abdullah</span>
          <span>Mohammed</span>
          <span>Ahmed<span className="c__caret" aria-hidden="true" /></span>
        </h1>
        <p className="c__claim">{t('hero.claim')}</p>
        <p className="c__hint">
          <span className="c__k">cmd</span>
          <span className="c__k">K</span>
          to jump
        </p>
      </section>

      <section className="c__work">
        <p className="c__label">selected work</p>
        <ul className="c__list">
          {projects.map((p, i) => (
            <li key={p.name}>
              <a className="c__row" href={p.href} target="_blank" rel="noreferrer noopener">
                <span className="c__i">{String(i + 1).padStart(2, '0')}</span>
                <span className="c__p">{p.name}</span>
                <span className="c__dots" aria-hidden="true" />
                <span className="c__l">{p.lang}</span>
                <span className="c__one">{locale === 'ar' ? p.descAr : p.desc.split(':')[0]}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="c__end">
        <p className="c__say">Say hello.</p>
        <a className="c__go" href="https://github.com/abdullah4xx" target="_blank" rel="noreferrer noopener">
          github.com/abdullah4xx
        </a>
      </section>
    </div>
  )
}
