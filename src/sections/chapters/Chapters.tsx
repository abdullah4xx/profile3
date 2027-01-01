import { useI18n } from '../../i18n'
import { chapters } from './chapters'

export default function Chapters() {
  const { t, n } = useI18n()

  return (
    <section className="chapters section" id="index" aria-labelledby="chapters-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="chapters-title">{t('chapters.title')}</h2>
          <span className="count">{n(String(chapters.length).padStart(2, '0'))}</span>
        </div>
        <ol className="chapters__list">
          {chapters.map((c, i) => (
            <li className="chapters__item reveal" key={c.id} style={{ transitionDelay: `${i * 70}ms` }}>
              <a className="chapters__link" href={c.href}>
                <span className="chapters__num mono">{n(String(i + 1).padStart(2, '0'))}</span>
                <span className="chapters__name">{t(c.name)}</span>
                <span className="chapters__note mono">{t(c.note)}</span>
                <span className="chapters__arrow" aria-hidden="true">
                  &#8594;
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
