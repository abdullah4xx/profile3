import { useI18n } from '../../i18n'
import DitherField from './DitherField'

export default function Hero() {
  const { t } = useI18n()

  return (
    <section className="hero" id="top">
      <DitherField />
      <div className="hero__inner wrap">
        <p className="hero__eyebrow">
          <span className="hero__dot" aria-hidden="true" />
          <span className="mono">{t('hero.eyebrow')}</span>
        </p>

        <h1 className="hero__name">
          <span className="hero__line">
            <span className="hero__word">{t('hero.first')}</span>
          </span>
          <span className="hero__line hero__line--alt">
            <span className="hero__word hero__word--alt">{t('hero.last')}</span>
          </span>
        </h1>

        <div className="hero__lower">
          <p className="hero__claim">{t('hero.claim')}</p>
          <ul className="hero__meta">
            <li className="mono">{t('hero.role')}</li>
            <li className="mono">{t('hero.place')}</li>
            <li className="mono">{t('hero.state')}</li>
          </ul>
        </div>
      </div>

      <div className="hero__foot wrap">
        <span className="mono hero__scroll">{t('hero.scroll')}</span>
        <span className="hero__track" aria-hidden="true">
          <span className="hero__tick" />
        </span>
      </div>
    </section>
  )
}
