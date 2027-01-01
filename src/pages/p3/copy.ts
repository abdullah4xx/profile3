/**
 * Every word on page 3, in both languages. Kept here rather than in
 * `src/locales` because this slice owns only `src/pages/p3`.
 */

export type Copy = {
  kicker: string
  title: string
  line: string
  hint: string
  index: string
  peak: string
  close: string
  repo: string
}

export const copy: Record<'en' | 'ar', Copy> = {
  en: {
    kicker: '03 — Terrain',
    title: 'Terrain',
    line: 'Six peaks. One year.',
    hint: 'Scroll to travel. Point at a peak.',
    index: 'Peaks',
    peak: 'Peak',
    close: 'Close',
    repo: 'Repository',
  },
  ar: {
    kicker: '٠٣ — التضاريس',
    title: 'التضاريس',
    line: 'ستّ قمم. سنة واحدة.',
    hint: 'مرّر للتنقّل. أشر إلى قمة.',
    index: 'القمم',
    peak: 'قمة',
    close: 'أغلق',
    repo: 'المستودع',
  },
}
