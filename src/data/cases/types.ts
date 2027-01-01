/** Copy that exists in both languages. Arabic is Modern Standard. */
export type L = { en: string; ar: string }

export type Decision = {
  title: L
  body: L
}

export type CaseShot = {
  src: string
  alt: L
  source: string
  note: L
}

export type Case = {
  slug: string
  index: string
  name: string
  year: string
  stack: string
  tagline: L
  problem: L
  decisions: Decision[]
  result: L
  shot: CaseShot
  facts: { label: L; value: string }[]
  href: string
  repo: string
}
