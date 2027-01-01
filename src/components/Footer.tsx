import type { Locale } from '../lib/router'
import { localePath } from '../lib/router'
import { useI18n } from '../i18n'

export default function Footer({ locale, path }: { locale: Locale; path: string }) {
  const { t } = useI18n()
  const other: Locale = locale === 'ar' ? 'en' : 'ar'

  return (
    <footer className="ftr">
      <div className="wrap ftr__inner">
        <span className="mono">{t('footer.name')}</span>
        <span className="mono ftr__built">{t('footer.built')}</span>
        <a className="mono ftr__lang" href={localePath(other, path)} hrefLang={other}>
          {t('locale.switch')}
        </a>
      </div>
    </footer>
  )
}
