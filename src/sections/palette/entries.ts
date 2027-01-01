import type { Key } from '../../i18n'
import type { Locale } from '../../lib/router'
import { chapters } from '../chapters/chapters'
import { projects } from '../work/projects'
import type { PaletteCopy } from './copy'

export type Group = 'sections' | 'projects' | 'actions'

export type Entry = {
  id: string
  group: Group
  label: string
  meta: string
  keywords: string
  run: () => void
}

type Deps = {
  t: (key: Key) => string
  locale: Locale
  copy: PaletteCopy
  goTo: (id: string) => void
  openExternal: (href: string) => void
  switchLanguage: () => void
}

/**
 * Sections come from the shared chapter list and projects from the work
 * slice, so the palette never holds a copy of the page that can go stale.
 */
export function buildEntries({ t, locale, copy, goTo, openExternal, switchLanguage }: Deps): Entry[] {
  const sections: Entry[] = [
    {
      id: 'top',
      group: 'sections',
      label: copy.top,
      meta: copy.topMeta,
      keywords: 'top home start hero opening section قسم',
      run: () => goTo('top'),
    },
    ...chapters.map((chapter) => ({
      id: chapter.id,
      group: 'sections' as const,
      label: t(chapter.name),
      meta: t(chapter.note),
      keywords: `${t(chapter.note)} ${chapter.id} section قسم أقسام`,
      run: () => goTo(chapter.id),
    })),
  ]

  const works: Entry[] = projects.map((project) => ({
    id: `project-${project.name}`,
    group: 'projects',
    label: project.name,
    meta: [project.lang, project.updated].filter(Boolean).join(' · '),
    keywords: `${project.desc} ${project.descAr} ${project.lang ?? ''} ${project.updated} ${project.repo} project مشروع مشاريع`,
    run: () => openExternal(project.href ?? project.repo),
  }))

  const actions: Entry[] = [
    {
      id: 'language',
      group: 'actions',
      label: copy.switchLanguage,
      meta: locale === 'ar' ? 'English' : 'العربية',
      keywords: 'language locale english arabic اللغة الإنجليزية',
      run: switchLanguage,
    },
    {
      id: 'github',
      group: 'actions',
      label: copy.github,
      meta: copy.githubMeta,
      keywords: 'github source code repository contact تواصل',
      run: () => openExternal('https://github.com/abdullah4xx'),
    },
  ]

  return [...sections, ...works, ...actions]
}
