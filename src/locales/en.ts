/**
 * Every string on the page, English. This file is the source of truth for keys:
 * a key that is missing here does not exist. `src/i18n` falls back to English
 * for any key Arabic has not translated yet, so a slice can add a key here and
 * land its copy without waiting for the translation.
 *
 * Keys are flat and namespaced with dots: section.key, section.sub.key.
 * `{name}` in a value is a placeholder filled by `t('key', { name })`.
 * `base.one` / `base.other` (and the Arabic zero/two/few/many) are plural forms
 * read by `plural(base, count)`; the number arrives as `{n}`.
 */
const en = {
  'ui.skip': 'Skip to content',
  'ui.open': 'Open',
  'ui.close': 'Close',
  'ui.back': 'Back',
  'ui.next': 'Next',
  'ui.prev': 'Previous',
  'ui.copy': 'Copy',
  'ui.copied': 'Copied',
  'ui.menu': 'Menu',
  'ui.search': 'Search',
  'ui.loading': 'Loading',
  'ui.empty': 'Nothing here',
  'ui.all': 'All',
  'ui.year': 'Year',
  'ui.role': 'Role',
  'ui.stack': 'Stack',
  'ui.visit': 'Visit',
  'ui.repo': 'Repository',

  'nav.work': 'Work',
  'nav.about': 'About',
  'nav.contact': 'Contact',
  'nav.directions': 'Directions',
  'nav.current': 'Current',
  'locale.switch': 'العربية',
  'locale.label': 'Switch language',

  'hero.eyebrow': 'Portfolio — 2027',
  'hero.first': 'Abdullah',
  'hero.last': 'Mohammed Ahmed',
  'hero.claim':
    'I build apps and tools: Android in Kotlin and Compose, agent tooling in TypeScript and Python, Linux underneath.',
  'hero.role': 'Agentic coding · Full-stack',
  'hero.place': 'Egypt',
  'hero.state': 'Building daily',
  'hero.scroll': 'Scroll',

  'chapters.title': 'Index',
  'chapters.1': 'Selected work',
  'chapters.1.note': 'Six projects, shipped',
  'chapters.2': 'About',
  'chapters.2.note': 'How I work',
  'chapters.3': 'Contact',
  'chapters.3.note': 'Say hello',

  'work.title': 'Selected work',
  'work.lead': 'Everything here is public and running. Each link opens the project itself.',
  'work.visit': 'Open',
  'work.count.one': '{n} project',
  'work.count.other': '{n} projects',

  'about.title': 'About',
  'about.p1':
    'I am a developer in Egypt. I build Android apps in Kotlin and Compose, tools in TypeScript and Python, and I keep Linux underneath all of it.',
  'about.p2':
    'Most of what I ship starts as a plan I write. Then agents take the slices, I keep the taste and the final merge, and the thing goes out.',
  'about.stack': 'Stack',
  'about.stack.value': 'Kotlin · Compose · TypeScript · React · Python · Linux',
  'about.now': 'Now',
  'about.now.value': 'Sawt, Tend and chalk',
  'about.elsewhere': 'Elsewhere',
  'about.elsewhere.value': 'GitHub, and this page',

  'contact.title': 'Say hello',
  'contact.lead': 'GitHub is the surest way to reach me. Everything I make is there, and so is my inbox.',
  'contact.github': 'github.com/abdullah4xx',

  'footer.built': 'Built by hand',
  'footer.name': 'Abdullah Mohammed Ahmed',
} as const

/** Literal keys, for tables that must name a string (see `sections/chapters`). */
export type EnKey = keyof typeof en

/** Per-locale document metadata: <title>, description, and the hreflang pair. */
export const enMeta = {
  title: 'Abdullah Mohammed Ahmed — Agentic coding, full-stack',
  description:
    'Abdullah Mohammed Ahmed builds apps and tools: Android in Kotlin and Compose, agent tooling in TypeScript and Python, Linux underneath.',
  locale: 'en_GB',
} as const

export default en as Record<string, string>
