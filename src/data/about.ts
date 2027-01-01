/**
 * The About section, in both languages.
 *
 * Every line here is a fact about Abdullah that can be checked against the
 * public record: repositories, releases, and what he has said about himself.
 * The section owns this file; nothing else reads it.
 */

export type Pair = { en: string; ar: string }

export type Step = { id: string; title: Pair; body: Pair }

export type Fact = { id: string; label: Pair; value: Pair }

export type StackGroup = { id: string; group: Pair; items: string[] }

export type Milestone = { id: string; date: Pair; name: string; note: Pair; href?: string }

export const statement: { lead: Pair; rest: Pair } = {
  lead: { en: 'I write the plan.', ar: 'أكتب الخطة.' },
  rest: {
    en: 'Agents take the slices. I keep the taste and the last merge.',
    ar: 'يتولّى الوكلاء تنفيذ الأجزاء، ويبقى لي الذوق والدمج الأخير.',
  },
}

export const intro: Pair = {
  en: 'Eighteen, in my final year of secondary school in Egypt. Android in Kotlin and Compose, agent tooling in TypeScript and Python, Arch Linux underneath.',
  ar: 'عمري ثمانية عشر عامًا، وأنا في السنة الأخيرة من المرحلة الثانوية في مصر. أندرويد بـ Kotlin و Compose، وأدوات للوكلاء بـ TypeScript و Python، و Arch Linux في الأساس.',
}

export const steps: Step[] = [
  {
    id: 'plan',
    title: { en: 'Plan', ar: 'الخطة' },
    body: {
      en: 'A written plan before any code. Nothing starts until I have read it.',
      ar: 'خطة مكتوبة قبل أي كود. لا يبدأ شيء قبل أن أقرأها.',
    },
  },
  {
    id: 'slices',
    title: { en: 'Slices', ar: 'الأجزاء' },
    body: {
      en: 'The work is cut into slices. Each agent owns its own files and nothing else.',
      ar: 'يُقسَّم العمل إلى أجزاء، لكل وكيل ملفاته هو، ولا شيء غيرها.',
    },
  },
  {
    id: 'merge',
    title: { en: 'Merge', ar: 'الدمج' },
    body: {
      en: 'The taste and the final merge stay with me. A release goes out only when the build passes.',
      ar: 'الذوق والدمج الأخير لي. لا يصدر إصدار حتى تنجح عملية البناء.',
    },
  },
]

export const facts: Fact[] = [
  { id: 'based', label: { en: 'Based', ar: 'المقر' }, value: { en: 'Egypt', ar: 'مصر' } },
  { id: 'age', label: { en: 'Age', ar: 'العمر' }, value: { en: '18', ar: '١٨' } },
  {
    id: 'school',
    label: { en: 'Studying', ar: 'الدراسة' },
    value: { en: 'Final year of secondary school', ar: 'السنة الأخيرة من المرحلة الثانوية' },
  },
  {
    id: 'languages',
    label: { en: 'Languages', ar: 'اللغات' },
    value: { en: 'Arabic first, English in code', ar: 'العربية أولًا، والإنجليزية في الشيفرة' },
  },
  {
    id: 'machine',
    label: { en: 'Machine', ar: 'الجهاز' },
    value: { en: 'Arch Linux, Hyprland', ar: 'Arch Linux و Hyprland' },
  },
  {
    id: 'focus',
    label: { en: 'Focus', ar: 'المجال' },
    value: { en: 'Agentic coding, full-stack', ar: 'البرمجة بالوكلاء، وفول ستاك' },
  },
  {
    id: 'now',
    label: { en: 'Now', ar: 'الآن' },
    value: { en: 'Tend, Futurity, chalk', ar: 'Tend و Futurity و chalk' },
  },
]

export const stack: StackGroup[] = [
  {
    id: 'languages',
    group: { en: 'Languages', ar: 'اللغات' },
    items: ['Kotlin', 'TypeScript', 'Python', 'Dart', 'Java'],
  },
  {
    id: 'android',
    group: { en: 'Android', ar: 'أندرويد' },
    items: ['Jetpack Compose', 'Material 3', 'Media3'],
  },
  {
    id: 'web',
    group: { en: 'Web', ar: 'الويب' },
    items: ['React', 'Vite', 'plain CSS'],
  },
  {
    id: 'cloud',
    group: { en: 'Cloud', ar: 'السحابة' },
    items: ['Cloudflare Workers', 'D1'],
  },
  {
    id: 'linux',
    group: { en: 'Linux', ar: 'لينكس' },
    items: ['Arch', 'Hyprland', 'PyQt6', 'PySide6'],
  },
  {
    id: 'tooling',
    group: { en: 'Tooling', ar: 'الأدوات' },
    items: ['GitHub Actions', 'MCP'],
  },
]

export const stackLabel: Pair = { en: 'Stack', ar: 'التقنيات' }

export const timelineLabel: Pair = { en: 'Shipped', ar: 'ما صدر' }

export const timelineYear: Pair = { en: '2026', ar: '٢٠٢٦' }

export const timelineFoot: Pair = {
  en: 'Twenty-four public repositories between September and December.',
  ar: 'أربعة وعشرون مستودعًا عامًا بين سبتمبر وديسمبر.',
}

export const milestones: Milestone[] = [
  {
    id: 'gitdesk',
    date: { en: '30 Sep', ar: '٣٠ سبتمبر' },
    name: 'Gitdesk',
    note: {
      en: 'Android as a second display for Linux, over a cable. Three releases on the day it opened.',
      ar: 'أندرويد شاشةً ثانية للينكس عبر كابل. ثلاثة إصدارات في يومه الأول.',
    },
    href: 'https://github.com/abdullah4xx/Gitdesk',
  },
  {
    id: 'cloudlink',
    date: { en: '03 Oct', ar: '٣ أكتوبر' },
    name: 'cloudlink',
    note: {
      en: 'Encrypted file sharing between Linux and Android, with no internet.',
      ar: 'مشاركة ملفات مشفّرة بين لينكس وأندرويد دون إنترنت.',
    },
    href: 'https://github.com/abdullah4xx/cloudlink',
  },
  {
    id: 'redget',
    date: { en: '23 Oct', ar: '٢٣ أكتوبر' },
    name: 'Redget',
    note: {
      en: 'A yt-dlp front end in PyQt6, with an Android app beside it.',
      ar: 'واجهة PyQt6 فوق yt-dlp، ومعها تطبيق أندرويد.',
    },
    href: 'https://github.com/abdullah4xx/Redget',
  },
  {
    id: 'ember',
    date: { en: '26 Oct', ar: '٢٦ أكتوبر' },
    name: 'ember',
    note: {
      en: 'A desktop companion for Linux with a Gemini chat window.',
      ar: 'رفيق سطح مكتب للينكس بنافذة محادثة مع Gemini.',
    },
    href: 'https://github.com/abdullah4xx/ember',
  },
  {
    id: 'lumi',
    date: { en: '04 Nov', ar: '٤ نوفمبر' },
    name: 'Lumi',
    note: {
      en: 'A wallpaper browser for Linux with a local web interface.',
      ar: 'متصفّح خلفيات للينكس بواجهة ويب محلية.',
    },
    href: 'https://github.com/abdullah4xx/Lumi',
  },
  {
    id: 'kinly',
    date: { en: '27 Nov', ar: '٢٧ نوفمبر' },
    name: 'Kinly',
    note: {
      en: 'A family chat that stays on the local network, end to end encrypted.',
      ar: 'محادثة عائلية تبقى داخل الشبكة المحلية، بتشفير طرفي.',
    },
    href: 'https://github.com/abdullah4xx/Kinly',
  },
  {
    id: 'tend',
    date: { en: '28 Nov', ar: '٢٨ نوفمبر' },
    name: 'Tend',
    note: {
      en: 'A quiet task list for Android. 1.0.0 today, 1.10.25 by the end of December.',
      ar: 'قائمة مهام هادئة لأندرويد. الإصدار 1.0.0 اليوم، و1.10.25 بنهاية ديسمبر.',
    },
    href: 'https://github.com/abdullah4xx/GlassTodo',
  },
  {
    id: 'muwjaz',
    date: { en: '19 Dec', ar: '١٩ ديسمبر' },
    name: 'Muwjaz',
    note: {
      en: 'A Quran recitation channel. Each video cut to the ayah, then scheduled.',
      ar: 'قناة لتلاوات القرآن. كل مقطع يُقطَع على الآيات ثم يُجدول.',
    },
  },
  {
    id: 'tools',
    date: { en: '20 Dec', ar: '٢٠ ديسمبر' },
    name: 'Widget Lab · SVGV · openMD',
    note: {
      en: 'Three Android tools in one day: widgets from JSON, an offline SVG viewer, a Markdown workspace.',
      ar: 'ثلاث أدوات أندرويد في يوم واحد: ويدجت من JSON، وعارض SVG دون اتصال، ومساحة عمل Markdown.',
    },
  },
  {
    id: 'futurity',
    date: { en: '23 Dec', ar: '٢٣ ديسمبر' },
    name: 'Futurity',
    note: {
      en: 'Letters and voice notes sealed until the date you choose. Android, web, and a Telegram bot.',
      ar: 'رسائل ومقاطع صوتية تُختم حتى التاريخ الذي تختاره. أندرويد وويب وبوت على تيليجرام.',
    },
    href: 'https://github.com/abdullah4xx/futurity',
  },
  {
    id: 'sawt',
    date: { en: '29 Dec', ar: '٢٩ ديسمبر' },
    name: 'Sawt',
    note: {
      en: 'A private music player: local library, five themes, a safeguard for Quran recitation.',
      ar: 'مشغّل موسيقى خاص: مكتبة محلية، وخمسة أنماط، وحماية لتلاوات القرآن.',
    },
    href: 'https://github.com/abdullah4xx/Sawt',
  },
  {
    id: 'live-app',
    date: { en: '31 Dec', ar: '٣١ ديسمبر' },
    name: 'Live App',
    note: {
      en: 'A real Android phone in its frame on a page, started on demand, with taps reaching it.',
      ar: 'هاتف أندرويد حقيقي داخل إطاره على صفحة، يعمل عند الطلب وتصل إليه اللمسات.',
    },
    href: 'https://github.com/abdullah4xx/live-app',
  },
]
