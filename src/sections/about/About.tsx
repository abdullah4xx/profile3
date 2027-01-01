import { useI18n } from '../../i18n'
import type { Locale } from '../../lib/router'
import {
  facts,
  intro,
  milestones,
  stack,
  stackLabel,
  statement,
  steps,
  timelineFoot,
  timelineLabel,
  timelineYear,
  type Milestone,
  type Pair,
} from '../../data/about'

function Row({ item, locale, delay }: { item: Milestone; locale: Locale; delay: number }) {
  const body = (
    <>
      <span className="about__tl-date mono">{item.date[locale]}</span>
      <span className="about__tl-body">
        <span className="about__tl-name">{item.name}</span>
        <span className="about__tl-note">{item.note[locale]}</span>
      </span>
      <span className="about__tl-go" aria-hidden="true">
        {item.href ? '\u2197' : ''}
      </span>
    </>
  )

  return (
    <li className={`about__tl-row reveal${item.href ? ' is-linked' : ''}`} style={{ transitionDelay: `${delay}ms` }}>
      {item.href ? (
        <a className="about__tl-item" href={item.href} target="_blank" rel="noreferrer noopener">
          {body}
        </a>
      ) : (
        <div className="about__tl-item">{body}</div>
      )}
    </li>
  )
}

export default function About() {
  const { t, locale } = useI18n()
  const p = (pair: Pair) => pair[locale]

  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="about-title">{t('about.title')}</h2>
          <span className="count">02</span>
        </div>

        <div className="about__intro reveal">
          <p className="about__statement">
            {p(statement.lead)} <em>{p(statement.rest)}</em>
          </p>
          <p className="about__note">{p(intro)}</p>
        </div>

        <ol className="about__steps reveal">
          {steps.map((s, i) => (
            <li className="about__step" key={s.id}>
              <span className="about__step-num mono">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="about__step-title">{p(s.title)}</h3>
              <p className="about__step-body">{p(s.body)}</p>
            </li>
          ))}
        </ol>

        <div className="about__cols">
          <aside className="about__side">
            <dl className="about__facts reveal">
              {facts.map((f) => (
                <div className="about__fact" key={f.id}>
                  <dt className="mono">{p(f.label)}</dt>
                  <dd>{p(f.value)}</dd>
                </div>
              ))}
            </dl>

            <div className="about__stack reveal">
              <h3 className="about__label mono">{p(stackLabel)}</h3>
              <dl className="about__stack-list">
                {stack.map((g) => (
                  <div className="about__stack-row" key={g.id}>
                    <dt className="mono">{p(g.group)}</dt>
                    <dd>{g.items.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          <div className="about__timeline">
            <div className="about__tl-head reveal">
              <h3 className="about__label mono">{p(timelineLabel)}</h3>
              <span className="about__tl-year">{p(timelineYear)}</span>
            </div>
            <ol className="about__tl">
              {milestones.map((m, i) => (
                <Row key={m.id} item={m} locale={locale} delay={Math.min(i, 6) * 40} />
              ))}
            </ol>
            <p className="about__tl-foot mono reveal">{p(timelineFoot)}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
