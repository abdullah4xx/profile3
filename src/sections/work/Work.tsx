import { useI18n } from '../../i18n'
import { projects } from './projects'

/** Only the newest, strongest things. No index, no filters, no counts. */
const featured = ['Sawt', 'Tend', 'chalk', 'futurity', 'widget-lab']

export default function Work() {
  const { t, locale, n } = useI18n()
  const list = featured
    .map((name) => projects.find((p) => p.name.toLowerCase() === name.toLowerCase()))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <section className="work section" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="work-title">{t('work.title')}</h2>
        </div>

        <ul className="hl">
          {list.map((p, i) => (
            <li className="hl__row reveal" key={p.name} style={{ transitionDelay: `${i * 50}ms` }}>
              <a className="hl__link" href={p.href} target="_blank" rel="noreferrer noopener">
                <span className="hl__i mono">{n(String(i + 1).padStart(2, '0'))}</span>
                <span className="hl__name">{p.name}</span>
                <span className="hl__one">{locale === 'ar' ? p.descAr.split('،')[0] : p.desc.split(':')[0]}</span>
                <span className="hl__go" aria-hidden="true">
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
