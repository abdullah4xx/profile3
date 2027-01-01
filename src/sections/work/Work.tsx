import { useI18n } from '../../i18n'
import { projects } from './projects'

export default function Work() {
  const { t, locale, n, plural } = useI18n()

  return (
    <section className="work section" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="work-title">{t('work.title')}</h2>
          <span className="count">{plural('work.count', projects.length)}</span>
        </div>
        <p className="work__lead">{t('work.lead')}</p>

        <ul className="work__list">
          {projects.map((p, i) => (
            <li className="work__row reveal" key={p.name} style={{ transitionDelay: `${i * 45}ms` }}>
              <a className="work__link" href={p.href} target="_blank" rel="noreferrer noopener">
                <span className="work__idx mono">{n(String(i + 1).padStart(2, '0'))}</span>
                <span className="work__name">{p.name}</span>
                <span className="work__desc">{locale === 'ar' ? p.descAr : p.desc}</span>
                <span className="work__meta mono">
                  {p.lang} · {p.year}
                </span>
                <span className="work__go" aria-hidden="true">
                  &#8599;
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
