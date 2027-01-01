import { useEffect } from 'react'
import { useLocation } from './lib/router'
import { I18nProvider } from './i18n'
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
import './styles/index.css'

export default function App() {
  const { locale, path } = useLocation()
  useReveal()

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
  }, [locale])

  return (
    <I18nProvider locale={locale}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Grain />
      <Cursor />
      <Header locale={locale} path={path} />
      <main id="main">
        <Hero />
        <Chapters />
        <Work />
        <About />
        <Contact />
      </main>
      <Footer locale={locale} path={path} />
    </I18nProvider>
  )
}
