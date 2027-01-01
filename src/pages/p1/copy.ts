/**
 * Copy for page 1, the corridor.
 *
 * The five slabs are the same five projects the work section shows, read from
 * `sections/work/projects.ts` so the name and the link are never typed twice.
 * Only the one-line text under each name is written here: it is this page's
 * voice, not the project's own description.
 */
import { projects, type Project } from '../../sections/work/projects'

export type Line = { en: string; ar: string }

export type Slab = { project: Project; line: Line }

/** Same five as `sections/work/Work.tsx`, in the order the corridor walks them. */
const order = ['Sawt', 'GlassTodo', 'chalk', 'futurity', 'widget-lab']

const lines: Record<string, Line> = {
  Sawt: { en: 'The first player. Five visual styles.', ar: 'أول مشغّل موسيقى، بخمسة أنماط بصرية.' },
  GlassTodo: { en: 'A task list that opens on today.', ar: 'قائمة مهام تفتح على اليوم.' },
  chalk: { en: 'A private workspace, drawn in chalk.', ar: 'مساحة عمل خاصة، مرسومة بالطباشير.' },
  futurity: { en: 'A letter to yourself, sealed until its day.', ar: 'رسالة إلى نفسك، مختومة حتى يومها.' },
  'widget-lab': { en: 'A studio for Android widgets.', ar: 'استوديو لويدجت أندرويد.' },
}

export const slabs: Slab[] = order.flatMap((id) => {
  const project = projects.find((p) => p.id === id)
  const line = lines[id]
  return project && line ? [{ project, line }] : []
})

export const copy = {
  eyebrow: { en: '01 / Corridor', ar: '٠١ / الممر' },
  title: { en: 'Five projects, hung in the walls.', ar: 'خمسة مشاريع معلّقة في الجدران.' },
  rail: { en: 'Projects in the corridor', ar: 'مشاريع الممر' },
  endTitle: { en: 'That is the corridor.', ar: 'هذا آخر الممر.' },
  endLead: { en: 'Everything else is on GitHub.', ar: 'والبقية على GitHub.' },
  back: { en: 'Back to the index', ar: 'رجوع إلى الفهرس' },
} satisfies Record<string, Line>
