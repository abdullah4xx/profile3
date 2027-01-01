import { useLocation } from '../lib/router'
import { useI18n } from '../i18n'
import { pages } from '../pages/registry'
import './switcher.css'

export default function Switcher() {
  const { locale, path } = useLocation()
  const { t } = useI18n()
  const clean = path.replace(/\/+$/, '') || '/'
  return (
    <nav className="sw" aria-label={t('nav.directions')}>
      <a className={"sw__i" + (clean === "/" ? " is-on" : "")} href={locale === 'ar' ? '/ar' : '/'}>
        <span className="sw__n">0</span>
        <span className="sw__t">{t('nav.current')}</span>
      </a>
      {pages.map((p) => (
        <a
          key={p.id}
          className={"sw__i" + (clean === p.href ? " is-on" : "")}
          href={locale === 'ar' ? `/ar${p.href}` : p.href}
        >
          <span className="sw__n">{p.id.replace('p', '')}</span>
          <span className="sw__t">{p.label[locale]}</span>
        </a>
      ))}
    </nav>
  )
}
