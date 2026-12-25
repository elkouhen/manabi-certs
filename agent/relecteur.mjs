// Outils de la relecture : ordre de passage, lecture d'une page AWS, contrôle des preuves.
import { createHash } from 'node:crypto'

export const hash = (q) => createHash('sha256').update(JSON.stringify(q)).digest('hex').slice(0, 16)

/** Les modifiées et les jamais lues d'abord, puis les plus anciennes au-delà du délai. */
export function choose(questions, state, today, days = 90) {
  const limit = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10)
  const age = (q) => (state[q.id]?.hash === hash(q) ? state[q.id].date : '')
  return questions.filter((q) => age(q) <= limit).sort((a, b) => age(a).localeCompare(age(b)))
}

export function allowed(url) {
  try {
    const { protocol, hostname, username, port } = new URL(url)
    return protocol === 'https:' && !username && !port && ['docs.aws.amazon.com', 'aws.amazon.com'].includes(hostname)
  } catch {
    return false
  }
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—' }
export const plain = (html) => html
  .replace(/^[\s\S]*?<main\b/i, '<main').replace(/\s+/g, ' ').replace(/<(script|style|svg|nav)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<\/?(p|li|tr|h\d|div|br|pre|td|th)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&#(x?)([\da-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/&(\w+);/g, (all, n) => ENTITIES[n] ?? all)
  .replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim()

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
/** La preuve tient-elle ? Citation d'au moins six mots, présente dans une page réellement lue. */
export function proven({ url, quote }, pages) {
  const page = pages.get(url?.split('#')[0])
  const said = norm(quote ?? '')
  return !!page && said.split(' ').length >= 6 && norm(page).includes(said)
}
