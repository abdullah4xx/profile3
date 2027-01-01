import type { Case, L } from './types'
import sawtShot from './shots/sawt.png'
import tendShot from './shots/tend.png'
import chalkShot from './shots/chalk.png'

/** Labels the case page needs. They belong in the locale files once the shell owns them. */
export const caseUi: Record<
  'back' | 'problem' | 'decisions' | 'result' | 'next' | 'visit' | 'missingTitle' | 'missingBody' | 'missingAction',
  L
> = {
  back: { en: 'All work', ar: 'كل الأعمال' },
  problem: { en: 'Problem', ar: 'المشكلة' },
  decisions: { en: 'Decisions', ar: 'القرارات' },
  result: { en: 'Result', ar: 'النتيجة' },
  next: { en: 'Next', ar: 'التالي' },
  visit: { en: 'Open project', ar: 'افتح المشروع' },
  missingTitle: { en: 'No such case', ar: 'لا يوجد هذا المشروع' },
  missingBody: {
    en: 'The link may be old. Every project is listed under work.',
    ar: 'قد يكون الرابط قديمًا. كل المشاريع مذكورة في قسم الأعمال.',
  },
  missingAction: { en: 'Back to work', ar: 'العودة إلى الأعمال' },
}

export const cases: Case[] = [
  {
    slug: 'sawt',
    index: '01',
    name: 'Sawt',
    year: '2026',
    stack: 'Kotlin · Compose · Media3',
    tagline: {
      en: 'A private Android music player for the library already on the phone.',
      ar: 'مشغّل موسيقى خاص لأندرويد، لمكتبتك الموجودة على هاتفك.',
    },
    problem: {
      en: 'The library is already on the phone. Sawt reads songs, albums, artists, genres and playlists through MediaStore, with no upload, no account, no ads and no tracking. The list was never the hard part. Everything around playback was: earbuds that report their own battery, a queue that survives the lock screen, and a recitation that must never be faded out.',
      ar: 'المكتبة موجودة على الهاتف أصلًا. يقرأ Sawt الأغاني والألبومات والفنانين والأنواع وقوائم التشغيل عبر MediaStore، دون رفع أو حساب أو إعلانات أو تتبّع. القائمة لم تكن الصعب. الصعب كان كل ما يحيط بالتشغيل: سماعات تُبلغ عن بطاريتها، وقائمة تبقى بعد قفل الشاشة، وتلاوة لا يجوز أن تُقطع بتلاشٍ.',
    },
    decisions: [
      {
        title: {
          en: 'Keep a proven engine, replace everything above it',
          ar: 'إبقاء محرّك مُجرَّب، واستبدال كل ما فوقه',
        },
        body: {
          en: 'An earlier player of his own ran to 2.8k lines, failed to build on main and still had no real queue. Auxio already had the queue, the foreground service, the notification and the MediaSession that lock-screen playback depends on. Sawt kept that engine and put its own library, look and language on top of it.',
          ar: 'مشغّل سابق من كتابته بلغ 2.8 ألف سطر، وفشل بناؤه على الفرع الرئيسي، ولم تكن فيه قائمة تشغيل حقيقية. وكانت مكتبة Auxio تملك القائمة وخدمة التشغيل في الخلفية والإشعار وMediaSession التي تعتمد عليها شاشة القفل. أبقى Sawt تلك الطبقة وأعاد بناء المكتبة والشكل واللغة فوقها.',
        },
      },
      {
        title: {
          en: 'The recitation safeguard sits in the playback engine',
          ar: 'حماية التلاوة داخل محرّك التشغيل',
        },
        body: {
          en: 'Quran recitation, adhan, ruqyah and adhkar are never crossfaded, overlapped or faded out early, whatever the crossfade setting says. It is enforced where the audio decisions are made rather than offered as a switch, because a recitation cut in half is not a preference.',
          ar: 'التلاوة والأذان والرقية والأذكار لا تتقاطع ولا تتلاشى ولا تُقطع مبكرًا، أيًّا كان إعداد التلاشي المتقاطع. يُفرض ذلك حيث تُتخذ قرارات الصوت، لا يُعرض كخيار، لأن تلاوة تُقطع في منتصفها ليست تفضيلًا.',
        },
      },
      {
        title: {
          en: 'A battery figure is measured or absent',
          ar: 'نسبة البطارية مقيسة أو غائبة',
        },
        body: {
          en: 'Earbuds report battery over more than one channel and the channels disagree. Sawt reads the system route, the BLE battery service and its own advertisement decoders, and when the reading is old it says so. It never fills the gap with a plausible number.',
          ar: 'تُبلغ السماعات عن البطارية عبر أكثر من قناة، والقنوات تختلف. يقرأ Sawt مسار النظام وخدمة بطارية BLE ومُفكِّكات الإعلانات الخاصة به، وإذا كانت القراءة قديمة قال ذلك. ولا يملأ الفراغ برقم معقول.',
        },
      },
    ],
    result: {
      en: 'Shipped and updating itself: CI builds and signs every release, the app checks GitHub Releases, verifies the SHA-256 and the signing certificate, then installs. Version 1.0.5 is out, in English and Arabic, with four visual styles, Inklet, Material 3, Liquid Glass and Blur, each with its own launcher icon.',
      ar: 'صدر ويُحدّث نفسه: يبني كل إصدار ويوقّعه في التكامل المستمر، ويفحص التطبيق إصدارات GitHub ويتحقق من SHA-256 وشهادة التوقيع ثم يثبّت. الإصدار 1.0.5 متاح، بالإنجليزية والعربية، وأربعة أنماط بصرية: Inklet وMaterial 3 وLiquid Glass وBlur، ولكل نمط أيقونته.',
    },
    shot: {
      src: sawtShot,
      alt: { en: 'The Sawt repository on GitHub', ar: 'مستودع Sawt على GitHub' },
      source: 'github.com/abdullah4xx/Sawt',
      note: { en: 'Repository, 1 January 2027', ar: 'المستودع، 1 يناير 2027' },
    },
    facts: [
      { label: { en: 'Platform', ar: 'المنصة' }, value: 'Android 7.0+' },
      { label: { en: 'Engine', ar: 'المحرك' }, value: 'AndroidX Media3' },
      { label: { en: 'Licence', ar: 'الرخصة' }, value: 'GPL-3.0' },
      { label: { en: 'Latest', ar: 'أحدث إصدار' }, value: '1.0.5' },
    ],
    href: 'https://github.com/abdullah4xx/Sawt',
    repo: 'https://github.com/abdullah4xx/Sawt',
  },
  {
    slug: 'tend',
    index: '02',
    name: 'Tend',
    year: '2026',
    stack: 'Kotlin · Compose · Cloudflare D1',
    tagline: {
      en: 'One list, one screen, and the same tasks on the phone and the web.',
      ar: 'قائمة واحدة، وشاشة واحدة، والمهام نفسها على الهاتف والويب.',
    },
    problem: {
      en: 'A task list is used in the two seconds before doing the thing, which rules out a spinner. The app opens on the tasks it last had; sync happens afterwards, through his own Cloudflare Worker, not a service that has to be up for the list to exist. It is shared with family, so it also had to be closed, in Arabic, and on the phone that is already in the room.',
      ar: 'تُستخدم قائمة المهام في الثانيتين السابقتين للفعل، وهذا يستبعد دوّارة تحميل. يفتح التطبيق على آخر ما لديه من مهام، وتأتي المزامنة بعد ذلك عبر عامله على Cloudflare، لا خدمة يجب أن تبقى متاحة لتوجد القائمة. وهي مشتركة مع الأسرة، فوجب أن تكون مغلقة، وبالعربية، وعلى الهاتف الموجود في الغرفة.',
    },
    decisions: [
      {
        title: {
          en: 'Its own accounts, closed by an invite code',
          ar: 'حسابات خاصة، مغلقة برمز دعوة',
        },
        body: {
          en: 'Sharing the list meant the sync layer needed accounts, and identity could not be handed to a third party. Sign-up takes a username, a password and an invite code he can change, and each account sees only its own tasks. Google sign-in was built, then dropped.',
          ar: 'مشاركة القائمة استلزمت حسابات في طبقة المزامنة، ولم يكن مقبولًا تسليم الهوية لطرف ثالث. التسجيل باسم مستخدم وكلمة مرور ورمز دعوة يغيّره، وكل حساب يرى مهامه وحده. بُني تسجيل الدخول بحساب Google ثم أُلغي.',
        },
      },
      {
        title: {
          en: 'The app updates itself, because it is on no store',
          ar: 'التطبيق يُحدّث نفسه، لأنه ليس في متجر',
        },
        body: {
          en: 'An update has to be something the app can do alone: check GitHub Releases, download the APK, confirm its signature matches the installed one, then offer a single tap. A debug build with a different signature fails that check, which is the point of having it.',
          ar: 'التحديث يجب أن يستطيع التطبيق فعله بنفسه: فحص إصدارات GitHub، وتنزيل الـAPK، والتأكد من مطابقة توقيعه للمثبَّت، ثم عرض نقرة واحدة. وبناء تجريبي بتوقيع مختلف يفشل في هذا الفحص، وهذا هو المقصود منه.',
        },
      },
      {
        title: {
          en: 'One list, two surfaces, two layouts',
          ar: 'قائمة واحدة، سطحان، وتخطيطان',
        },
        body: {
          en: 'The Android app and the web app read the same rows from the same D1 database, over a documented API with personal access tokens and de-duplication underneath. The web app keeps a desktop layout of its own, with a sidebar, categories and progress, instead of the phone screen stretched.',
          ar: 'يقرأ تطبيق أندرويد وتطبيق الويب الصفوف نفسها من قاعدة D1 نفسها، عبر واجهة برمجية موثّقة ورموز وصول شخصية ومنع للتكرار تحتها. ولتطبيق الويب تخطيط مكتبي خاص به: شريط جانبي وأقسام وتقدّم، لا شاشة هاتف ممدودة.',
        },
      },
    ],
    result: {
      en: 'Version 1.10.25, 12.8 MB, on Android 8.0 and up: tasks with durations and date ranges, a home-screen widget, reminders, recurrence, subtasks, statistics and a calendar view, in Arabic and English. The web app opens in Arabic with a desktop layout and its own about page.',
      ar: 'الإصدار 1.10.25 بحجم 12.8 ميجابايت، على أندرويد 8.0 فأحدث: مهام بمدد ونطاقات تاريخ، وويدجت للشاشة الرئيسية، وتذكيرات، وتكرار، ومهام فرعية، وإحصاءات، وعرض تقويم، بالعربية والإنجليزية. ويفتح تطبيق الويب بالعربية بتخطيط مكتبي وصفحة تعريف خاصة به.',
    },
    shot: {
      src: tendShot,
      alt: { en: 'The Tend landing page in Arabic', ar: 'صفحة Tend التعريفية بالعربية' },
      source: 'abdullah4xx.cc.cd/GlassTodo',
      note: { en: 'Landing page, 1 January 2027', ar: 'صفحة التعريف، 1 يناير 2027' },
    },
    facts: [
      { label: { en: 'Platform', ar: 'المنصة' }, value: 'Android 8.0+' },
      { label: { en: 'Licence', ar: 'الرخصة' }, value: 'MIT' },
      { label: { en: 'Size', ar: 'الحجم' }, value: '12.8 MB' },
      { label: { en: 'Latest', ar: 'أحدث إصدار' }, value: '1.10.25' },
    ],
    href: 'https://abdullah4xx.github.io/GlassTodo/',
    repo: 'https://github.com/abdullah4xx/GlassTodo',
  },
  {
    slug: 'chalk',
    index: '03',
    name: 'chalk',
    year: '2026',
    stack: 'TypeScript · Workers · D1',
    tagline: {
      en: 'A workspace drawn on a board, for talking to the agent that answers for him.',
      ar: 'مساحة عمل مرسومة على لوح، للتحدث إلى الوكيل الذي يجيب عنه.',
    },
    problem: {
      en: 'The interesting part of an agent is not the reply. It is what the agent is doing while nobody is looking. chalk had to show a conversation, the projects it belongs to, and the state of every agent in the room, without turning into a dashboard. It also holds his messages, so it had to be private by default.',
      ar: 'الجزء المهم في الوكيل ليس ردّه، بل ما يفعله حين لا ينظر أحد. احتاج chalk إلى إظهار المحادثة والمشاريع التي تنتمي إليها وحالة كل وكيل في الغرفة، دون أن يتحول إلى لوحة تحكم. وهو يحفظ رسائله، فوجب أن يكون خاصًا افتراضيًا.',
    },
    decisions: [
      {
        title: {
          en: 'The board is the interface, not a theme laid over one',
          ar: 'اللوح هو الواجهة، لا سمةً فوقها',
        },
        body: {
          en: 'Strokes are chalk, borders are drawn twice, and the agent has a body: a stick figure standing at the side of the room. No card, nothing floating, no chrome that could be mistaken for structure. The conversation is the only object on the page, so the page can be a board.',
          ar: 'الخطوط طباشير، والحدود تُرسم مرتين، وللوكيل جسد: شكل عصوي يقف إلى جانب الغرفة. لا بطاقة، ولا شيء يطفو، ولا واجهة تُظن هيكلًا. المحادثة هي الشيء الوحيد في الصفحة، فتصحّ الصفحة لوحًا.',
        },
      },
      {
        title: {
          en: 'The agents get a panel, not a log',
          ar: 'للوكيل لوحة، لا سجل',
        },
        body: {
          en: 'A subagents list names each agent, its project and what it is doing now: a name, a project, a state word. He needs to know whether something is running, not to read what it typed on the way there.',
          ar: 'قائمة الوكلاء الفرعيين تسمّي كل وكيل ومشروعه وما يفعله الآن: اسم ومشروع وكلمة حالة. يحتاج أن يعرف هل هناك ما يعمل، لا أن يقرأ ما كُتب في الطريق إلى ذلك.',
        },
      },
      {
        title: {
          en: 'A door with two keys',
          ar: 'باب بمفتاحين',
        },
        body: {
          en: 'A room holds messages that would not go on a public page, so the way in is a password or a passkey, and the workspace says private in its own corner instead of explaining itself in copy.',
          ar: 'الغرفة تحمل رسائل لا تُنشر في صفحة عامة، فالدخول بكلمة مرور أو بمفتاح مرور، وتعلن المساحة أنها خاصة في زاويتها بدل أن تشرح ذلك في نص.',
        },
      },
    ],
    result: {
      en: 'Running at chalk.cc.cd: rooms and projects in an index at the side, a composer with attachments, and the agent answering inside the room it was asked in. Build 31.',
      ar: 'يعمل على chalk.cc.cd: غرف ومشاريع في فهرس جانبي، ومحرّر رسائل مع مرفقات، والوكيل يجيب داخل الغرفة التي سُئل فيها. البناء 31.',
    },
    shot: {
      src: chalkShot,
      alt: { en: 'The chalk workspace with a conversation and the agent status panel', ar: 'مساحة chalk مع محادثة ولوحة حالة الوكيل' },
      source: 'chalk.cc.cd/app',
      note: { en: 'Workspace, 1 January 2027', ar: 'مساحة العمل، 1 يناير 2027' },
    },
    facts: [
      { label: { en: 'Platform', ar: 'المنصة' }, value: 'Web' },
      { label: { en: 'Stack', ar: 'التقنيات' }, value: 'TypeScript' },
      { label: { en: 'Access', ar: 'الدخول' }, value: 'Password · passkey' },
      { label: { en: 'Build', ar: 'البناء' }, value: '31' },
    ],
    href: 'https://chalk.cc.cd/',
    repo: 'https://github.com/abdullah4xx/chalk',
  },
]

export function findCase(slug: string): Case | undefined {
  return cases.find((c) => c.slug === slug)
}

export function nextCase(slug: string): Case {
  const i = cases.findIndex((c) => c.slug === slug)
  return cases[(i + 1) % cases.length]
}

export type { Case }
