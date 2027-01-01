import { useI18n } from '../../i18n'

export default function About() {
  const { t } = useI18n()

  const facts = [
    { k: t('about.stack'), v: t('about.stack.value') },
    { k: t('about.now'), v: t('about.now.value') },
    { k: t('about.elsewhere'), v: t('about.elsewhere.value') },
  ]

  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="about-title">{t('about.title')}</h2>
          <span className="count">02</span>
        </div>

        <div className="about__grid">
          <div className="about__body reveal">
            <p>{t('about.p1')}</p>
            <p>{t('about.p2')}</p>
          </div>

          <dl className="about__facts reveal">
            {facts.map((f) => (
              <div className="about__fact" key={f.k}>
                <dt className="mono">{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
