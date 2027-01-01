import { useEffect, type MouseEvent } from 'react'
import { localePath, navigate, useLocation } from '../../lib/router'
import { useI18n } from '../../i18n'
import { caseUi, cases, findCase, nextCase } from '../../data/cases'
import './case.css'

/**
 * Case studies, one route per project: /work/:slug.
 *
 * The shell renders the home sections unconditionally, so while a case route is
 * open this component marks the document and case.css hides the other sections.
 * When the shell routes by path, drop the `data-case` bridge and render <Case />
 * only for /work/:slug.
 */
export default function Case() {
  const { locale } = useI18n()
  const { path } = useLocation()
  const match = /^\/work\/([^/]+)$/.exec(path)
  const item = match ? findCase(match[1]) : undefined
  const active = match !== null
  const home = localePath(locale, '/')

  useEffect(() => {
    const root = document.documentElement
    if (active) root.setAttribute('data-case', '')
    else root.removeAttribute('data-case')
    return () => root.removeAttribute('data-case')
  }, [active])

  useEffect(() => {
    if (!item) return
    const previous = document.title
    document.title = `${item.name} · Abdullah Mohammed Ahmed`
    return () => {
      document.title = previous
    }
  }, [item])

  const back = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    navigate(home)
    window.setTimeout(() => {
      document.getElementById('work')?.scrollIntoView({ block: 'start' })
    }, 90)
  }

  const go = (slug: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    navigate(localePath(locale, `/work/${slug}`))
  }

  const ui = caseUi

  if (!match) return null

  const bar = (
    <div className="case__bar wrap">
      <a className="case__back mono" href={`${home}#work`} onClick={back}>
        <svg
          className="case__arrow"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <path d="M13 8H3M7 4L3 8l4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {ui.back[locale]}
      </a>
      <span className="mono case__count">{item ? `${item.index} / ${String(cases.length).padStart(2, '0')}` : ''}</span>
    </div>
  )

  if (!item) {
    return (
      <article className="case">
        {bar}
        <div className="case__head wrap">
          <h1 className="case__title">{ui.missingTitle[locale]}</h1>
          <p className="case__tagline">{ui.missingBody[locale]}</p>
          <p className="case__return">
            <a className="case__back mono" href={`${home}#work`} onClick={back}>
              {ui.missingAction[locale]}
            </a>
          </p>
        </div>
      </article>
    )
  }

  const next = nextCase(item.slug)

  return (
    <article className="case" id="case">
      {bar}

      <header className="case__head wrap">
        <p className="case__eyebrow mono">
          <span>{item.year}</span>
          <span aria-hidden="true">·</span>
          <span>{item.stack}</span>
        </p>
        <h1 className="case__title">{item.name}</h1>
        <p className="case__tagline">{item.tagline[locale]}</p>
      </header>

      <figure className="case__shot wrap">
        <div className="case__frame">
          <img src={item.shot.src} alt={item.shot.alt[locale]} width={1280} height={720} />
        </div>
        <figcaption className="case__cap mono">
          <span className="case__src">{item.shot.source}</span>
          <span>{item.shot.note[locale]}</span>
        </figcaption>
      </figure>

      <dl className="case__facts wrap">
        {item.facts.map((f) => (
          <div className="case__fact" key={f.label.en}>
            <dt className="mono">{f.label[locale]}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>

      <section className="case__block wrap" aria-labelledby="case-problem">
        <h2 className="case__label mono" id="case-problem">
          {ui.problem[locale]}
        </h2>
        <div className="case__prose">
          <p>{item.problem[locale]}</p>
        </div>
      </section>

      <section className="case__block wrap" aria-labelledby="case-decisions">
        <h2 className="case__label mono" id="case-decisions">
          {ui.decisions[locale]}
        </h2>
        <ol className="case__decisions">
          {item.decisions.map((d, i) => (
            <li className="case__decision reveal" key={d.title.en} style={{ transitionDelay: `${i * 70}ms` }}>
              <span className="case__num mono">{String(i + 1).padStart(2, '0')}</span>
              <h3>{d.title[locale]}</h3>
              <p>{d.body[locale]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="case__block wrap" aria-labelledby="case-result">
        <h2 className="case__label mono" id="case-result">
          {ui.result[locale]}
        </h2>
        <div className="case__prose">
          <p>{item.result[locale]}</p>
          <p className="case__links">
            <a className="case__visit mono" href={item.href} target="_blank" rel="noreferrer noopener">
              {ui.visit[locale]}
              <svg
                className="case__up"
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <path d="M3 9L9 3M9 3H4.2M9 3v4.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <a className="case__repo mono" href={item.repo} target="_blank" rel="noreferrer noopener">
              {item.repo.replace('https://', '')}
            </a>
          </p>
        </div>
      </section>

      <nav className="case__next wrap" aria-label={ui.next[locale]}>
        <a className="case__nextlink" href={localePath(locale, `/work/${next.slug}`)} onClick={go(next.slug)}>
          <span className="case__nextlabel mono">
            {ui.next[locale]} · {next.index}
          </span>
          <span className="case__nextname">{next.name}</span>
          <svg
            className="case__nextarrow"
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            aria-hidden="true"
          >
            <path d="M5 14h18M16 7l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </nav>
    </article>
  )
}
