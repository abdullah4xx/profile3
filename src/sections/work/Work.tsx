import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useI18n } from '../../i18n'
import { counts, kinds, projects, type Kind, type Project } from './projects'
import { monthLabel, strings } from './copy'

type Filter = Kind | 'all'
type Sort = 'recent' | 'name'

const filters: Filter[] = ['all', ...kinds]
const REST_ID = 'work-rest'

export default function Work() {
  const { locale, n } = useI18n()
  const s = strings(locale)
  const [filter, setFilter] = useState<Filter>('all')
  const [sort, setSort] = useState<Sort>('recent')
  const [open, setOpen] = useState(false)
  const chips = useRef<HTMLDivElement | null>(null)

  const keep = (p: Project) => filter === 'all' || p.kind === filter

  const featured = useMemo(() => projects.filter((p) => p.featured && keep(p)), [filter])
  const rest = useMemo(() => {
    const list = projects.filter((p) => !p.featured && keep(p))
    return sort === 'name'
      ? [...list].sort((a, b) => a.name.localeCompare(b.name, locale))
      : [...list].sort((a, b) => b.updated.localeCompare(a.updated) || a.name.localeCompare(b.name, locale))
  }, [filter, sort, locale])

  /* A filter is a request to see something, so the full list opens with it. */
  const showRest = open || filter !== 'all'

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key as 'ArrowLeft' | 'ArrowRight']
    const edge = event.key === 'Home' ? 0 : event.key === 'End' ? filters.length - 1 : undefined
    if (edge === undefined && step === undefined) return
    const buttons = Array.from(chips.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (at < 0) return
    event.preventDefault()
    const rtl = locale === 'ar'
    const next =
      edge ?? at + (event.key === 'ArrowRight' ? (rtl ? -1 : 1) : rtl ? 1 : -1)
    buttons[(next + buttons.length) % buttons.length]?.focus()
  }

  return (
    <section className="work section" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="work-title">{s.title}</h2>
          <span className="count">{s.repositories(counts.all)}</span>
        </div>

        <p className="work__lead">{s.lead}</p>

        <div className="work__filters">
          <span className="work__filter-label mono" id="work-filter-label">
            {s.filter}
          </span>
          <div
            className="work__chips"
            role="group"
            aria-labelledby="work-filter-label"
            ref={chips}
            onKeyDown={moveFocus}
          >
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className="work__chip"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {s.kinds[f]}
                <span className="work__chip-count" aria-hidden="true">
                  {counts[f]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {featured.length > 0 && (
          <ol className="work__featured">
            {featured.map((p, i) => (
              <li className="work__entry reveal" key={p.id} style={{ transitionDelay: `${i * 60}ms` }}>
                <div className="work__spec mono">
                  <span className="work__num">{n(String(i + 1).padStart(2, '0'))}</span>
                  <span className="work__spec-meta">
                    <span>{s.kinds[p.kind]}</span>
                    <span>{monthLabel(p.updated, locale)}</span>
                  </span>
                </div>

                <div className="work__main">
                  <h3 className="work__name">
                    <a href={p.href ?? p.repo} target="_blank" rel="noreferrer noopener">
                      {p.name}
                    </a>
                  </h3>
                  <p className="work__desc">{locale === 'ar' ? p.descAr : p.desc}</p>
                  {p.stack && <p className="work__stack mono">{p.stack}</p>}
                </div>

                <div className="work__acts">
                  {p.href && (
                    <a className="work__act" href={p.href ?? p.repo} target="_blank" rel="noreferrer noopener">
                      {s.open}
                      <span className="work__act-arrow" aria-hidden="true">
                        &#8599;
                      </span>
                    </a>
                  )}
                  <a className="work__act" href={p.repo} target="_blank" rel="noreferrer noopener">
                    {s.source}
                    <span className="work__act-arrow" aria-hidden="true">
                      &#8599;
                    </span>
                  </a>
                </div>
              </li>
            ))}
          </ol>
        )}

        <div className="work__rest">
          {filter === 'all' && (
            <button
              type="button"
              className="work__more"
              aria-expanded={open}
              aria-controls={REST_ID}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="work__more-label">
                {s.more}
                <span className="work__more-count mono">{counts.all - featured.length}</span>
              </span>
              <span className="work__more-sign" aria-hidden="true" />
            </button>
          )}

          {showRest && (
            <div className="work__panel" id={REST_ID}>
              <div className="work__panel-head">
                <span className="mono">{s.repositories(rest.length)}</span>
                <div className="work__sort" role="group" aria-label={s.sort}>
                  <button type="button" aria-pressed={sort === 'recent'} onClick={() => setSort('recent')}>
                    {s.recent}
                  </button>
                  <button type="button" aria-pressed={sort === 'name'} onClick={() => setSort('name')}>
                    {s.byName}
                  </button>
                </div>
              </div>

              <ul className="work__list">
                {rest.map((p) => (
                  <li className="work__row" key={p.id}>
                    <a className="work__row-main" href={p.repo} target="_blank" rel="noreferrer noopener">
                      <span className="work__row-name">
                        {p.name}
                        {p.fork && (
                          <span className="work__tag mono" title={p.fork}>
                            {s.fork}
                          </span>
                        )}
                      </span>
                      <span className="work__row-desc">{locale === 'ar' ? p.descAr : p.desc}</span>
                    </a>
                    <span className="work__row-meta mono">
                      <span>{s.kinds[p.kind]}</span>
                      {p.lang && <span>{p.lang}</span>}
                      <span>{monthLabel(p.updated, locale)}</span>
                      {p.href && (
                        <a className="work__row-site" href={p.href ?? p.repo} target="_blank" rel="noreferrer noopener">
                          {s.open}
                          <span aria-hidden="true">&#8599;</span>
                        </a>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
