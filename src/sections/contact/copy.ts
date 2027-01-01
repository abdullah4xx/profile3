import { SITE } from '../../seo/site'

export type ContactRoute = {
  label: string
  value: string
  note: string
  href: string
}

export type ContactCopy = {
  lead: string
  copy: string
  copied: string
  copiedNote: string
  place: string
  top: string
  routes: ContactRoute[]
}

/** The two addresses that exist. No email until he says which one is public. */
const routesEn: ContactRoute[] = [
  {
    label: 'GitHub',
    value: 'github.com/abdullah4xx',
    note: 'Code, issues, mail',
    href: SITE.github,
  },
  {
    label: 'This site',
    value: 'github.com/abdullah4xx/profile3',
    note: 'Source, MIT',
    href: SITE.repo,
  },
]

const routesAr: ContactRoute[] = [
  {
    label: 'GitHub',
    value: 'github.com/abdullah4xx',
    note: 'الكود والمسائل والبريد',
    href: SITE.github,
  },
  {
    label: 'هذا الموقع',
    value: 'github.com/abdullah4xx/profile3',
    note: 'الشيفرة، رخصة MIT',
    href: SITE.repo,
  },
]

export const contactCopy: Record<'en' | 'ar', ContactCopy> = {
  en: {
    lead: 'No contact form. One address, and I read it.',
    copy: 'Copy handle',
    copied: 'Copied',
    copiedNote: 'Handle copied to the clipboard',
    place: 'Cairo',
    top: 'Back to top',
    routes: routesEn,
  },
  ar: {
    lead: 'لا يوجد نموذج تواصل. عنوان واحد، وأقرأ ما يصل إليه.',
    copy: 'انسخ المعرّف',
    copied: 'تم النسخ',
    copiedNote: 'تم نسخ المعرّف إلى الحافظة',
    place: 'القاهرة',
    top: 'إلى الأعلى',
    routes: routesAr,
  },
}

export type NotFoundCopy = {
  label: string
  title: string
  line: string
  home: string
  github: string
  foot: string
}

export const notFoundCopy: Record<'en' | 'ar', NotFoundCopy> = {
  en: {
    label: 'Page not found',
    title: 'This page is not here.',
    line: 'The rest of the site is. Start again from the top, or find me on GitHub.',
    home: 'Home',
    github: 'GitHub',
    foot: SITE.name,
  },
  ar: {
    label: 'الصفحة غير موجودة',
    title: 'هذه الصفحة غير موجودة.',
    line: 'بقية الموقع موجودة. ابدأ من الأعلى، أو تجدني على GitHub.',
    home: 'الرئيسية',
    github: 'GitHub',
    foot: SITE.nameAr,
  },
}
