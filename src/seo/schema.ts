import { SITE, absolute, localeUrl } from './site'
import { seoCopy } from './copy'

/** schema.org Person + WebSite + ProfilePage, as one @graph. */
export function profileGraph(locale: 'en' | 'ar', imageUrl: string) {
  const person = `${absolute('/')}#person`
  const site = `${absolute('/')}#website`
  const page = localeUrl(locale) + '#page'
  const copy = seoCopy[locale]

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': person,
        name: SITE.name,
        alternateName: SITE.nameAr,
        url: absolute('/'),
        image: imageUrl,
        jobTitle: locale === 'ar' ? 'مطوّر فول ستاك' : 'Full-stack developer',
        description: copy.description,
        knowsAbout: SITE.stack,
        sameAs: [SITE.github],
        address: {
          '@type': 'PostalAddress',
          addressCountry: SITE.country,
        },
        mainEntityOfPage: { '@id': page },
      },
      {
        '@type': 'WebSite',
        '@id': site,
        url: absolute('/'),
        name: SITE.name,
        inLanguage: ['en', 'ar'],
        publisher: { '@id': person },
      },
      {
        '@type': 'ProfilePage',
        '@id': page,
        url: localeUrl(locale),
        inLanguage: locale,
        isPartOf: { '@id': site },
        mainEntity: { '@id': person },
      },
    ],
  }
}
