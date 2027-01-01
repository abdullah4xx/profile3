import { useEffect } from 'react'
import { useLocation } from './lib/router'
import { I18nProvider, useI18n } from './i18n'
import { useReveal } from './lib/reveal'
import Header from './components/Header'
import Footer from './components/Footer'
import Cursor from './components/Cursor'
import Grain from './components/Grain'
import Hero from './sections/hero/Hero'
import Chapters from './sections/chapters/Chapters'
import Work from './sections/work/Work'
import About from './sections/about/About'
import Contact from './sections/contact/Contact'
import Case from './sections/case/Case'
import Lab from './sections/lab/Lab'
import Palette from './sections/palette/Palette'
import B from './directions/b/B'
import C from './directions/c/C'
import Switcher from './directions/Switcher'
import './styles/index.css'

function Skip() {
  const { t } = useI18n()
  return (
    <a className="skip" href="#main">
      {t('ui.skip')}
    </a>
  )
}

export default function App() {
  const { locale, path } = useLocation()
  const isAlt = path.startsWith('/b') || path.startsWith('/c')
  useReveal()

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
  }, [locale])

  return (
    <I18nProvider locale={locale}>
      <Skip />
      <Grain />
      <Cursor />
      {!isAlt && <Header locale={locale} path={path} />}
      <main id="main">
        {path.startsWith('/b') ? <B /> : path.startsWith('/c') ? <C /> : (
        <>
        <Hero />
        <Chapters />
        <Work />
        <Lab />
        <About />
        <Contact />
        <Case />
        </>
        )}
      </main>
      {!isAlt && <Footer locale={locale} path={path} />}
      <Palette />
      <Switcher />
    </I18nProvider>
  )
}
