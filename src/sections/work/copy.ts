import type { Locale } from '../../lib/router'
import type { Kind } from './projects'

type Copy = {
  title: string
  lead: string
  filter: string
  kinds: Record<Kind | 'all', string>
  more: string
  recent: string
  byName: string
  sort: string
  open: string
  source: string
  fork: string
  repositories: (n: number) => string
}

const months: Record<Locale, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
}

/** "2026-12" -> "Dec 2026" / "ديسمبر 2026" */
export function monthLabel(value: string, locale: Locale): string {
  const [year, month] = value.split('-')
  const name = months[locale][Number(month) - 1] ?? ''
  return `${name} ${year}`
}

const table: Record<Locale, Copy> = {
  en: {
    title: 'Selected work',
    lead: 'The six I would show first, and every other public repository after them. Android in Kotlin and Compose, the web on Cloudflare, and the small tools I build for myself.',
    filter: 'Kind',
    kinds: { all: 'All', android: 'Android', web: 'Web', tool: 'Tool', experiment: 'Experiment' },
    more: 'Everything else',
    recent: 'Recent',
    byName: 'A–Z',
    sort: 'Sort',
    open: 'Open',
    source: 'Source',
    fork: 'fork',
    repositories: (n) => `${n} ${n === 1 ? 'repository' : 'repositories'}`,
  },
  ar: {
    title: 'أعمال مختارة',
    lead: 'الستة التي أبدأ بها، ثم كل مستودع عام بعدها. تطبيقات أندرويد بـ Kotlin و Compose، وعمل على الويب عبر Cloudflare، وأدوات صغيرة أبنيها لنفسي.',
    filter: 'النوع',
    kinds: { all: 'الكل', android: 'أندرويد', web: 'ويب', tool: 'أدوات', experiment: 'تجارب' },
    more: 'كل ما تبقّى',
    recent: 'الأحدث',
    byName: 'أ–ي',
    sort: 'الترتيب',
    open: 'افتح',
    source: 'المصدر',
    fork: 'منسوخ',
    repositories: (n) => {
      if (n === 1) return 'مستودع واحد'
      if (n === 2) return 'مستودعان'
      if (n >= 3 && n <= 10) return `${n} مستودعات`
      return `${n} مستودعًا`
    },
  },
}

export function strings(locale: Locale): Copy {
  return table[locale] ?? table.en
}
