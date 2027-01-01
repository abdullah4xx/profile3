export type PageId = 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6'

import type { Locale } from '../lib/router'

/** The switcher's own words, one per language: the nav must read in the page's language. */
export type PageLabel = Record<Locale, string>

export const pages: { id: PageId; href: string; label: PageLabel }[] = [
  { id: 'p1', href: '/1', label: { en: 'One', ar: 'واحد' } },
  { id: 'p2', href: '/2', label: { en: 'Two', ar: 'اثنان' } },
  { id: 'p3', href: '/3', label: { en: 'Three', ar: 'ثلاثة' } },
  { id: 'p4', href: '/4', label: { en: 'Four', ar: 'أربعة' } },
  { id: 'p5', href: '/5', label: { en: 'Five', ar: 'خمسة' } },
  { id: 'p6', href: '/6', label: { en: 'Six · all 3D', ar: 'ستة · ثلاثي الأبعاد' } },
]
