export type WeightCopy = {
  name: string
  note: string
  hint: string
  axis: string
  specimen: string
  unit: 'letter' | 'word'
  min: number
  max: number
}

export type PendulumCopy = {
  name: string
  note: string
  hint: string
  play: string
  pause: string
  reset: string
}

export type LatticeCopy = {
  name: string
  note: string
  hint: string
  seed: string
  placeholder: string
  play: string
  pause: string
  step: string
  rule: string
  word: string
}

export type LabCopy = {
  title: string
  count: string
  lead: string
  weight: WeightCopy
  pendulum: PendulumCopy
  lattice: LatticeCopy
}

export const copy: Record<'en' | 'ar', LabCopy> = {
  en: {
    title: 'Playground',
    count: '03',
    lead: 'Three pieces that run in this page. None of them is a screenshot.',
    weight: {
      name: 'Weight',
      note: 'One line of the sans. Each letter takes its weight from the light.',
      hint: 'Drag across the line, or tab in and use the arrow keys.',
      axis: 'wght',
      specimen: 'Abdullah Mohammed Ahmed',
      unit: 'letter',
      min: 300,
      max: 600,
    },
    pendulum: {
      name: 'Pendulum',
      note: 'Lengths tuned to periods that drift apart and align again every two minutes.',
      hint: 'Drag to scrub. Space plays and pauses, arrows set the swing.',
      play: 'Play',
      pause: 'Pause',
      reset: 'Reset',
    },
    lattice: {
      name: 'Lattice',
      note: 'Rule 30 grown from one scanline of a word you type.',
      hint: 'Type a word, pick a rule, step it by hand.',
      seed: 'Word',
      placeholder: 'your word',
      play: 'Play',
      pause: 'Pause',
      step: 'Step',
      rule: 'Rule',
      word: 'abdullah',
    },
  },
  ar: {
    title: 'المختبر',
    count: '03',
    lead: 'ثلاث قطع تعمل داخل هذه الصفحة. لا شيء منها صورة.',
    weight: {
      name: 'الثقل',
      note: 'سطر واحد من الخط. كل حرف يأخذ ثقله من الضوء.',
      hint: 'اسحب على السطر، أو انتقل إليه بلوحة المفاتيح واستخدم الأسهم.',
      axis: 'wght',
      specimen: 'عبدالله محمد أحمد',
      unit: 'word',
      min: 400,
      max: 700,
    },
    pendulum: {
      name: 'البندول',
      note: 'أطوال مضبوطة على دورات تتباعد ثم تعود إلى الاصطفاف كل دقيقتين.',
      hint: 'اسحب للتنقل في الزمن. المسافة تشغّل وتوقف، والأسهم تضبط المدى.',
      play: 'تشغيل',
      pause: 'إيقاف',
      reset: 'إعادة',
    },
    lattice: {
      name: 'الشبكة',
      note: 'القاعدة ٣٠ تنمو من سطر واحد مأخوذ من كلمة تكتبها.',
      hint: 'اكتب كلمة، اختر قاعدة، وتقدّم خطوة بخطوة.',
      seed: 'الكلمة',
      placeholder: 'كلمتك',
      play: 'تشغيل',
      pause: 'إيقاف',
      step: 'خطوة',
      rule: 'القاعدة',
      word: 'عبدالله',
    },
  },
}
