import type { Key } from '../../i18n'

export type Chapter = { id: string; href: string; name: Key; note: Key }

export const chapters: Chapter[] = [
  { id: 'work', href: '#work', name: 'chapters.1', note: 'chapters.1.note' },
  { id: 'about', href: '#about', name: 'chapters.2', note: 'chapters.2.note' },
  { id: 'contact', href: '#contact', name: 'chapters.3', note: 'chapters.3.note' },
]
