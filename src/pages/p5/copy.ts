/** Copy for slot 5 only. The shell owns src/locales; this page owns these lines. */
export type PageCopy = {
  label: string
  points: (n: string) => string
  hint: string
}

export const copy: Record<'en' | 'ar', PageCopy> = {
  en: {
    label: 'Point cloud',
    points: (n) => `${n} points`,
    hint: 'Move the pointer. Scroll to clear.',
  },
  ar: {
    label: 'سحابة نقاط',
    points: (n) => `${n} نقطة`,
    hint: 'حرّك المؤشر، ثم مرّر للأسفل.',
  },
}
