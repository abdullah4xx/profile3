export type SeoCopy = {
  title: string
  description: string
  image: string
  imageAlt: string
  ogLocale: string
  ogLocaleAlt: string
}

export const seoCopy: Record<'en' | 'ar', SeoCopy> = {
  en: {
    title: 'Abdullah Mohammed Ahmed — Agentic coding, full-stack',
    description:
      'Abdullah Mohammed Ahmed builds apps and tools: Android in Kotlin and Compose, agent tooling in TypeScript and Python, Linux underneath.',
    image: '/og/en.png',
    imageAlt: 'Abdullah Mohammed Ahmed, agentic coding and full-stack, Egypt.',
    ogLocale: 'en_US',
    ogLocaleAlt: 'ar_EG',
  },
  ar: {
    title: 'عبدالله محمد أحمد — برمجة بالوكلاء وفول ستاك',
    description:
      'عبدالله محمد أحمد يبني تطبيقات وأدوات: أندرويد بـ Kotlin و Compose، وأدوات للوكلاء بـ TypeScript و Python، ولينكس في الأساس.',
    image: '/og/ar.png',
    imageAlt: 'عبدالله محمد أحمد، برمجة بالوكلاء وفول ستاك، مصر.',
    ogLocale: 'ar_EG',
    ogLocaleAlt: 'en_US',
  },
}
