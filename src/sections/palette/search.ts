/**
 * Query matching for the palette.
 *
 * Folding keeps a map from folded characters back to their index in the
 * original string, so a match can be highlighted in the text as it is
 * written (Arabic diacritics are dropped, not rewritten in place).
 */

export type Match = { score: number; indices: number[] }

const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0640]/

function foldChar(ch: string): string {
  const c = ch.toLowerCase()
  if (MARKS.test(c)) return ''
  switch (c) {
    case 'أ':
    case 'إ':
    case 'آ':
    case 'ٱ':
      return 'ا'
    case 'ى':
      return 'ي'
    case 'ة':
      return 'ه'
    case 'ؤ':
      return 'و'
    case 'ئ':
      return 'ي'
    default:
      return c
  }
}

type Folded = { text: string; map: number[] }

function fold(input: string): Folded {
  let text = ''
  const map: number[] = []
  for (let i = 0; i < input.length; i += 1) {
    const c = foldChar(input.charAt(i))
    if (c) {
      text += c
      map.push(i)
    }
  }
  return { text, map }
}

function isBoundary(s: string, i: number): boolean {
  if (i === 0) return true
  return /[\s·—–/,.:;()[\]#]/.test(s.charAt(i - 1))
}

type Hit = { score: number; indices: number[] }

function findToken(token: string, source: Folded, subsequence: boolean): Hit | null {
  const at = source.text.indexOf(token)
  if (at >= 0) {
    const indices: number[] = []
    for (let i = at; i < at + token.length; i += 1) indices.push(source.map[i])
    const bonus = isBoundary(source.text, at) ? 60 : 0
    return { score: 100 + bonus - Math.min(at, 40) - Math.min(source.text.length - token.length, 60) * 0.2, indices }
  }

  if (!subsequence) return null

  // Subsequence: "swt" finds "Sawt". Rewards runs that stay together.
  const indices: number[] = []
  let cursor = 0
  let runs = 0
  let last = -2
  for (let i = 0; i < source.text.length && cursor < token.length; i += 1) {
    if (source.text.charAt(i) === token.charAt(cursor)) {
      if (i !== last + 1) runs += 1
      last = i
      indices.push(source.map[i])
      cursor += 1
    }
  }
  if (cursor < token.length) return null
  const spread = (indices[indices.length - 1] - indices[0] + 1) / token.length
  return { score: Math.max(12, 46 - runs * 8 - spread * 4), indices }
}

/**
 * Every whitespace-separated token must land somewhere. A token found in the
 * label counts three times as much as one found in the keywords, and only
 * label hits are highlighted.
 */
export function match(query: string, label: string, keywords = ''): Match | null {
  const tokens = query.trim().split(/\s+/).filter(Boolean)
  if (!tokens.length) return { score: 0, indices: [] }

  const labelFolded = fold(label)
  const keysFolded = keywords ? fold(keywords) : null
  const indices: number[] = []
  let score = 0

  for (const raw of tokens) {
    const token = fold(raw).text
    if (!token) continue
    const inLabel = findToken(token, labelFolded, true)
    if (inLabel) {
      score += inLabel.score * 3
      indices.push(...inLabel.indices)
      continue
    }
    const inKeys = keysFolded ? findToken(token, keysFolded, false) : null
    if (inKeys) {
      score += inKeys.score
      continue
    }
    return null
  }

  return { score, indices }
}
