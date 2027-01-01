import { useI18n } from '../../i18n'

export default function Contact() {
  const { t } = useI18n()

  return (
    <section className="contact section" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="contact-title">{t('contact.title')}</h2>
          <span className="count">03</span>
        </div>

        <div className="contact__body reveal">
          <p className="contact__lead">{t('contact.lead')}</p>
          <a className="contact__link" href="https://github.com/abdullah4xx" target="_blank" rel="noreferrer noopener">
            <span className="contact__link-text">{t('contact.github')}</span>
            <span className="contact__link-arrow" aria-hidden="true">
              &#8599;
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
