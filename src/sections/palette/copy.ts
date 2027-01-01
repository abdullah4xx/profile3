import type { Locale } from '../../lib/router'

/**
 * The palette carries its own copy: the shared locale files belong to the
 * Arabic slice, so nothing here edits them. English is the base, Arabic is
 * Modern Standard Arabic.
 */
export type PaletteCopy = {
  trigger: string
  dialog: string
  placeholder: string
  sections: string
  projects: string
  actions: string
  empty: string
  move: string
  open: string
  close: string
  closeLabel: string
  top: string
  topMeta: string
  switchLanguage: string
  github: string
  githubMeta: string
  results: (count: number) => string
}

const en: PaletteCopy = {
  trigger: 'Search',
  dialog: 'Search this page',
  placeholder: 'Sections and projects',
  sections: 'Sections',
  projects: 'Projects',
  actions: 'Actions',
  empty: 'No results',
  move: 'Move',
  open: 'Open',
  close: 'Close',
  closeLabel: 'Close search',
  top: 'Top of page',
  topMeta: 'Home',
  switchLanguage: 'Switch language',
  github: 'GitHub profile',
  githubMeta: 'abdullah4xx',
  results: (count) => (count === 1 ? '1 result' : `${count} results`),
}

const ar: PaletteCopy = {
  trigger: 'بحث',
  dialog: 'ابحث في هذه الصفحة',
  placeholder: 'الأقسام والمشاريع',
  sections: 'الأقسام',
  projects: 'المشاريع',
  actions: 'إجراءات',
  empty: 'لا نتائج',
  move: 'تنقّل',
  open: 'افتح',
  close: 'إغلاق',
  closeLabel: 'إغلاق البحث',
  top: 'أعلى الصفحة',
  topMeta: 'الرئيسية',
  switchLanguage: 'تغيير اللغة',
  github: 'حساب GitHub',
  githubMeta: 'abdullah4xx',
  results: (count) => (count === 1 ? 'نتيجة واحدة' : `${count} نتيجة`),
}

const copy: Record<Locale, PaletteCopy> = { en, ar }

export function copyFor(locale: Locale): PaletteCopy {
  return copy[locale] ?? copy.en
}
