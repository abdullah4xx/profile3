import { lazy, Suspense, useEffect } from 'react'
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
const P1 = lazy(() => import('./pages/p1/P1'))
const P2 = lazy(() => import('./pages/p2/P2'))
const P3 = lazy(() => import('./pages/p3/P3'))
const P4 = lazy(() => import('./pages/p4/P4'))
const P5 = lazy(() => import('./pages/p5/P5'))
const P6 = lazy(() => import('./pages/p6/P6'))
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
        <Suspense fallback={null}>
        {clean === '/1' ? <P1 /> : clean === '/2' ? <P2 /> : clean === '/3' ? <P3 /> : clean === '/4' ? <P4 /> : clean === '/5' ? <P5 /> : clean === '/6' ? <P6 /> : (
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
        </Suspense>
      </main>
      {!isAlt && <Footer locale={locale} path={path} />}
      {!isAlt && <Palette />}
      <Switcher />
    </I18nProvider>
  )
}
