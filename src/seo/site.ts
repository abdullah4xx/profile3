/** One place for every absolute address the metadata needs. */
export const SITE = {
  origin: 'https://profile3.abdullah684u.workers.dev',
  name: 'Abdullah Mohammed Ahmed',
  nameAr: 'عبدالله محمد أحمد',
  handle: 'abdullah4xx',
  github: 'https://github.com/abdullah4xx',
  repo: 'https://github.com/abdullah4xx/profile3',
  country: 'EG',
  countryName: 'Egypt',
  stack: ['Kotlin', 'Jetpack Compose', 'TypeScript', 'React', 'Python', 'Linux'],
} as const

export function absolute(path: string): string {
  return SITE.origin + path
}

/** The published URL for a locale. Trailing slash matches the host's html_handling. */
export function localeUrl(locale: 'en' | 'ar'): string {
  return locale === 'ar' ? absolute('/ar/') : absolute('/')
}
