import type { Locale } from '../../lib/router'
import { projects } from '../../sections/work/projects'

/** The same five the work section leads with. */
const featured = ['Sawt', 'Tend', 'chalk', 'futurity', 'widget-lab']

export type WorkCard = {
  key: string
  index: string
  name: string
  line: string
  meta: string
  href: string
}

/** The repository's own words, cut to the first clause so a card holds one line. */
function oneLine(text: string, locale: Locale): string {
  return locale === 'ar' ? text.split('،')[0] : text.split(':')[0]
}

export function cards(locale: Locale): WorkCard[] {
  return featured
    .map((name) => projects.find((p) => p.name.toLowerCase() === name.toLowerCase()))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p, i) => ({
      key: p.id,
      index: String(i + 1).padStart(2, '0'),
      name: p.name,
      line: oneLine(locale === 'ar' ? p.descAr : p.desc, locale),
      meta: p.stack ?? p.lang ?? '',
      href: p.href ?? p.repo,
    }))
}

export type Copy = {
  label: string
  hint: string
  indexTitle: string
  /** The name as text: the h1, and the letters the scene extrudes. */
  name: string
  lines: [string, string, string]
}

const table: Record<Locale, Copy> = {
  en: {
    label: '04 — Type in space',
    hint: 'Scroll',
    indexTitle: 'Selected work',
    name: 'Abdullah Mohammed Ahmed',
    lines: ['ABDULLAH', 'MOHAMMED', 'AHMED'],
  },
  ar: {
    label: '٠٤ — الحرف في الفضاء',
    hint: 'مرّر',
    indexTitle: 'أعمال مختارة',
    name: 'عبدالله محمد أحمد',
    lines: ['ABDULLAH', 'MOHAMMED', 'AHMED'],
  },
}

export function strings(locale: Locale): Copy {
  return table[locale] ?? table.en
}
