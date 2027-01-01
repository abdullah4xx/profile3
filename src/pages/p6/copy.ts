/**
 * Page 6 copy. It lives here, not in src/locales, because this page owns
 * src/pages/p6/** and nothing else. Every other string on the page comes from
 * the shared dictionary (`useI18n`), so nothing is duplicated.
 *
 * Short by design: a handful of lines, nothing explains itself.
 */
import type { Locale } from '../../lib/router'
import type { Kind } from '../../sections/work/projects'

export type PageCopy = {
  /** Room marker in the top bar. */
  room: string
  /** One line, shown until the first wheel, drag or key. */
  hint: string
  /** Rail label for screen readers. */
  rail: string
  /** Kind of project, one word each. */
  kind: Record<Kind, string>
}

export const pageCopy: Record<Locale, PageCopy> = {
  en: {
    room: 'Room',
    hint: 'Scroll · drag · arrows',
    rail: 'Panels',
    kind: {
      android: 'Android',
      web: 'Web',
      tool: 'Tool',
      experiment: 'Experiment',
    },
  },
  ar: {
    room: 'الغرفة',
    hint: 'مرّر · اسحب · الأسهم',
    rail: 'اللوحات',
    kind: {
      android: 'أندرويد',
      web: 'ويب',
      tool: 'أداة',
      experiment: 'تجربة',
    },
  },
}
