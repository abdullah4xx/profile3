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
import P1 from './pages/p1/P1'
import P2 from './pages/p2/P2'
import P3 from './pages/p3/P3'
import P4 from './pages/p4/P4'
import P5 from './pages/p5/P5'
import P6 from './pages/p6/P6'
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
  const clean = path.replace(/\/+$/, '') || '/'
  const isAlt = clean !== '/'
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
        {clean === '/b' ? <B /> : clean === '/c' ? <C /> : clean === '/1' ? <P1 /> : clean === '/2' ? <P2 /> : clean === '/3' ? <P3 /> : clean === '/4' ? <P4 /> : clean === '/5' ? <P5 /> : clean === '/6' ? <P6 /> : (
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
