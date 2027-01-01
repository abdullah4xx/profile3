/**
 * The page's own copy, in both languages. Kept inside the slice: the shared
 * locales belong to another slice and this page adds no keys to them.
 */
export type Chapter = {
  id: string
  object: string
  line: string
}

type Copy = {
  kicker: string
  title: string
  hint: string
  objects: string[]
  chapters: Chapter[]
  end: string
  endLink: string
}

export const copy: Record<'en' | 'ar', Copy> = {
  en: {
    kicker: 'Object theatre',
    title: 'One stone, five objects.',
    hint: 'Drag to turn',
    objects: ['block', 'disc', 'tablet', 'capsule', 'crystal', 'column'],
    chapters: [
      {
        id: 'Audix',
        object: 'disc',
        line: 'Your own library, and four ways to see it.',
      },
      {
        id: 'GlassTodo',
        object: 'tablet',
        line: 'One line to add. Today, and nothing else.',
      },
      {
        id: 'futurity',
        object: 'capsule',
        line: 'Sealed on the phone, opened on the day you choose.',
      },
      {
        id: 'chalk',
        object: 'crystal',
        line: 'One owner, three rooms, a key that lets an agent reply.',
      },
      {
        id: 'computer-use-mcp',
        object: 'column',
        line: 'A whole desktop an agent can hold.',
      },
    ],
    end: 'github.com/abdullah4xx',
    endLink: 'https://github.com/abdullah4xx',
  },
  ar: {
    kicker: 'مسرح الأشكال',
    title: 'حجر واحد، خمسة أشكال.',
    hint: 'اسحب للتدوير',
    objects: ['الكتلة', 'القرص', 'اللوح', 'الكبسولة', 'البلّور', 'العمود'],
    chapters: [
      {
        id: 'Audix',
        object: 'القرص',
        line: 'مكتبتك أنت، وأربعة أنماط لرؤيتها.',
      },
      {
        id: 'GlassTodo',
        object: 'اللوح',
        line: 'سطر واحد للإضافة، ولا شيء غير اليوم.',
      },
      {
        id: 'futurity',
        object: 'الكبسولة',
        line: 'يُختم على الهاتف، ويُفتح في اليوم الذي تختاره.',
      },
      {
        id: 'chalk',
        object: 'البلّور',
        line: 'مالك واحد، وثلاث غرف، ومفتاح يتيح للوكيل أن يردّ.',
      },
      {
        id: 'computer-use-mcp',
        object: 'العمود',
        line: 'سطح مكتب كامل يستطيع الوكيل الإمساك به.',
      },
    ],
    end: 'github.com/abdullah4xx',
    endLink: 'https://github.com/abdullah4xx',
  },
}
