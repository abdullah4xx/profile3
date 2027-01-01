export type Project = {
  name: string
  desc: string
  descAr: string
  lang: string
  year: string
  href: string
  repo: string
}

export const projects: Project[] = [
  {
    name: 'Sawt',
    desc: 'A clean, private music player for Android: local library, Bluetooth device intelligence, a Quran recitation safeguard, five visual styles.',
    descAr: 'مشغّل موسيقى خاص لأندرويد: مكتبة محلية، ومعرفة أجهزة البلوتوث، وحماية لتلاوات القرآن، وخمسة أنماط بصرية.',
    lang: 'Kotlin',
    year: '2026',
    href: 'https://abdullah4xx.github.io/Sawt/',
    repo: 'https://github.com/abdullah4xx/Sawt',
  },
  {
    name: 'Tend',
    desc: 'A quiet task list for Android. Jetpack Compose, a home-screen widget, and optional Cloudflare sync.',
    descAr: 'قائمة مهام هادئة لأندرويد: Jetpack Compose، وويدجت للشاشة الرئيسية، ومزامنة اختيارية عبر Cloudflare.',
    lang: 'Kotlin',
    year: '2026',
    href: 'https://abdullah4xx.github.io/GlassTodo/',
    repo: 'https://github.com/abdullah4xx/GlassTodo',
  },
  {
    name: 'chalk',
    desc: 'A private, chalk-drawn workspace where you talk to the agent that answers for you.',
    descAr: 'مساحة عمل خاصة مرسومة بالطباشير، تتحدث فيها إلى الوكيل الذي يجيب عنك.',
    lang: 'TypeScript',
    year: '2026',
    href: 'https://chalk.cc.cd/',
    repo: 'https://github.com/abdullah4xx/chalk',
  },
  {
    name: 'Redget',
    desc: 'Video and audio downloader: a PyQt6 front-end for yt-dlp, with an Android app beside it.',
    descAr: 'تنزيل الفيديو والصوت: واجهة PyQt6 فوق yt-dlp، مع تطبيق أندرويد بجانبها.',
    lang: 'Python',
    year: '2026',
    href: 'https://github.com/abdullah4xx/Redget',
    repo: 'https://github.com/abdullah4xx/Redget',
  },
  {
    name: 'widget-lab',
    desc: 'Declarative JSON-to-widget studio: import, validate, customize and pin animated home-screen widgets from a .widget.json file.',
    descAr: 'استوديو ويدجت من JSON: استيراد وتحقق وتخصيص وتثبيت ويدجت متحركة على الشاشة الرئيسية من ملف .widget.json.',
    lang: 'Kotlin',
    year: '2026',
    href: 'https://abdullah4xx.github.io/widget-lab/',
    repo: 'https://github.com/abdullah4xx/widget-lab',
  },
  {
    name: 'svgv',
    desc: 'A permanent-dark, fully offline SVG viewer for Android: Compose, Material 3, SAF storage, no permissions.',
    descAr: 'عارض SVG داكن يعمل دون اتصال بالكامل على أندرويد: Compose و Material 3 وتخزين SAF، دون أي أذونات.',
    lang: 'Kotlin',
    year: '2026',
    href: 'https://abdullah4xx.github.io/svgv/',
    repo: 'https://github.com/abdullah4xx/svgv',
  },
]
