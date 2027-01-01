/**
 * كل نص في الموقع، بالعربية الفصحى. Every string on the page, in Modern
 * Standard Arabic. Not Egyptian colloquial: "مرّر للأسفل" not "انزل", "تطوير
 * متكامل" not "فول ستاك".
 *
 * Technical names (Kotlin, Compose, TypeScript, GitHub) stay in Latin script;
 * the fonts fall back per glyph, so a mixed line keeps its Latin words in the
 * Latin face and its Arabic in Naskh. Numbers are Arabic-Indic in prose and
 * everywhere `t()` fills `{n}`, which uses `toLocaleDigits` for the locale.
 */
const ar: Record<string, string> = {
  'ui.skip': 'تجاوز إلى المحتوى',
  'ui.open': 'افتح',
  'ui.close': 'أغلق',
  'ui.back': 'رجوع',
  'ui.next': 'التالي',
  'ui.prev': 'السابق',
  'ui.copy': 'انسخ',
  'ui.copied': 'تم النسخ',
  'ui.menu': 'القائمة',
  'ui.search': 'بحث',
  'ui.loading': 'جارٍ التحميل',
  'ui.empty': 'لا شيء هنا',
  'ui.all': 'الكل',
  'ui.year': 'السنة',
  'ui.role': 'الدور',
  'ui.stack': 'التقنيات',
  'ui.visit': 'زيارة',
  'ui.repo': 'المستودع',

  'nav.work': 'الأعمال',
  'nav.about': 'نبذة',
  'nav.contact': 'تواصل',
  'nav.directions': 'الاتجاهات',
  'nav.current': 'الحالي',
  'locale.switch': 'English',
  'locale.label': 'تغيير اللغة',

  'hero.eyebrow': 'ملف أعمال — ٢٠٢٧',
  'hero.first': 'عبدالله',
  'hero.last': 'محمد أحمد',
  'hero.claim':
    'أبني تطبيقات وأدوات: أندرويد بلغة Kotlin و Compose، وأدوات للوكلاء بلغة TypeScript و Python، وكلها على لينكس.',
  'hero.role': 'البرمجة بالوكلاء · تطوير متكامل',
  'hero.place': 'مصر',
  'hero.state': 'أبني كل يوم',
  'hero.scroll': 'مرّر للأسفل',

  'chapters.title': 'الفهرس',
  'chapters.1': 'أعمال مختارة',
  'chapters.1.note': 'ستة مشاريع منشورة',
  'chapters.2': 'نبذة',
  'chapters.2.note': 'طريقة عملي',
  'chapters.3': 'تواصل',
  'chapters.3.note': 'راسلني',

  'work.title': 'أعمال مختارة',
  'work.lead': 'كل ما هنا منشور ويعمل الآن، وكل رابط يفتح المشروع نفسه.',
  'work.visit': 'افتح',
  'work.count.zero': 'لا مشاريع',
  'work.count.one': 'مشروع واحد',
  'work.count.two': 'مشروعان',
  'work.count.few': '{n} مشاريع',
  'work.count.many': '{n} مشروعًا',
  'work.count.other': '{n} مشروع',

  'about.title': 'نبذة',
  'about.p1':
    'مطوّر في مصر. أبني تطبيقات أندرويد بلغة Kotlin و Compose، وأدوات بلغة TypeScript و Python، ولينكس أساس كل ذلك.',
  'about.p2':
    'معظم ما أنشره يبدأ بخطة أكتبها. يتولى الوكلاء بعدها الأجزاء، وأحتفظ أنا بالذوق والدمج الأخير، ثم يخرج العمل.',
  'about.stack': 'التقنيات',
  // A list of Latin names reads left to right, so it is wrapped in a first-strong
  // isolate (U+2066 … U+2069): inside an Arabic paragraph it would otherwise be
  // laid out right to left and the list would appear reversed.
  'about.stack.value': '\u2066Kotlin · Compose · TypeScript · React · Python · Linux\u2069',
  'about.now': 'الآن',
  'about.now.value': 'Sawt و Tend و chalk',
  'about.elsewhere': 'في مكان آخر',
  'about.elsewhere.value': 'GitHub، وهذه الصفحة',

  'contact.title': 'لنتحدث',
  'contact.lead': 'GitHub هو الطريق الأضمن للوصول إليّ. كل ما أصنعه هناك، وكذلك بريدي.',
  'contact.github': 'github.com/abdullah4xx',

  'footer.built': 'مبني باليد',
  'footer.name': 'عبدالله محمد أحمد',
}

export const arMeta = {
  title: 'عبدالله محمد أحمد — البرمجة بالوكلاء وتطوير متكامل',
  description:
    'عبدالله محمد أحمد يبني تطبيقات وأدوات: أندرويد بلغة Kotlin و Compose، وأدوات للوكلاء بلغة TypeScript و Python، وعلى لينكس يقوم كل ذلك.',
  locale: 'ar_EG',
} as const

export default ar
