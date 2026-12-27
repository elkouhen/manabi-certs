// Outils de la relecture : ordre de passage, lecture d'une page officielle, contrôle des preuves.
import { createHash } from 'node:crypto'

// La traduction jointe à une question n'entre pas dans son empreinte.
export const hash = ({ anglais, ...q }) => createHash('sha256').update(JSON.stringify(q)).digest('hex').slice(0, 16)

/** Les modifiées et les jamais lues d'abord, puis les plus anciennes au-delà du délai. */
export function choose(questions, state, today, days = 90) {
  const limit = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10)
  const age = (q) => (state[q.id]?.hash === hash(q) && state[q.id].result !== 'ecrit' ? state[q.id].date : '')
  return questions.filter((q) => age(q) <= limit).sort((a, b) => age(a).localeCompare(age(b)))
}

const KINDS = { numbers: 'what', items: 'q', objects: 'name', architectures: 'name' }
/** Chaque élément de la FAQ, avec sa traduction et un identifiant qui survit à un changement d'ordre. */
export function entries(faq, en) {
  const english = (v) => (Array.isArray(v) ? v.map(english) : en[v] ?? v)
  const entry = (id, service, nature, doc, texte) =>
    ({ id, service, nature, doc, texte, traduction: Object.fromEntries(Object.entries(texte).map(([k, v]) => [k, english(v)])) })
  return Object.entries(faq).flatMap(([service, topic]) => [
    entry(`faq/${service}/intro`, service, 'intro', topic.doc, { intro: topic.intro }),
    ...Object.entries(KINDS).flatMap(([nature, key]) => topic[nature].map(({ doc, part, group, customer_side, ...texte }) =>
      entry(`faq/${service}/${nature}/${texte[key]}`, service, nature, doc, texte))),
  ])
}

/** Les nombres d'un texte, écrits de la même façon : « 1 769,5 » et « 1,769.5 » donnent 1769.5. Ceux des noms (S3, AES-256) sont ignorés. */
export const figures = (text) => [...new Set([...text.matchAll(/(?<![\p{L}\d_-]|\d[.,])\d+(?:[ \u00a0\u202f,]\d{3}(?!\d))*(?:[.,]\d+)?(?![\p{L}\d])/gu)]
  .map(([n]) => n.replace(/[ \u00a0\u202f,](?=\d{3}(?!\d))/g, '').replace(',', '.')))]

/** Les chiffres affirmés qu'aucune preuve ne reprend. Ceux de l'énoncé et des options d'une question sont des données. */
export function uncovered(x, proofs) {
  const given = new Set(x.stem ? figures([x.stem, ...x.options.map((o) => o.text)].join('\n')) : [])
  const said = x.stem ? [...x.options.map((o) => o.why), x.takeaway, x.twist] : Object.values(x.texte).flat()
  const claimed = new Set(figures(proofs.map((p) => p.claim).join('\n')))
  return figures(said.join('\n')).filter((n) => !given.has(n) && !claimed.has(n))
}

/**
 * Ce qu'on sait d'un texte : [date du dernier contrôle, certitude sur 10, état]. Calculé, jamais estimé.
 * 10 est réservé à une relecture par une personne certifiée : aucun texte ne l'a aujourd'hui.
 */
export function certainty(x, state, proofs) {
  const seen = state[x.id]
  if (!seen) return [null, 2, 'jamais']
  const same = seen.hash === hash(x), quotes = proofs[x.id]?.length ?? 0
  const [score, status] = seen.result === 'ok' ? (same ? [quotes > 1 ? 9 : quotes ? 8 : 6, 'ok'] : [5, 'modifie'])
    : seen.result === 'confirme' ? (same ? [1, 'doute'] : [6, 'corrige'])
    : seen.result === 'ecrit' ? (same ? [5, 'ecrit'] : [4, 'modifie'])
    : [3, 'doute']
  return [seen.date, score, status]
}

/** Les textes qui contiennent tous les termes : là où la même erreur peut se cacher. */
export function search(texts, terms, except) {
  const wanted = (terms ?? []).map((t) => t.toLowerCase()).filter(Boolean)
  return wanted.length ? texts.filter(({ id, text }) => id !== except && wanted.every((t) => text.toLowerCase().includes(t))).map(({ id }) => id) : []
}

export const OFFICIAL = ['docs.aws.amazon.com', 'aws.amazon.com', 'docs.cloud.google.com', 'cloud.google.com']
export function allowed(url) {
  try {
    const { protocol, hostname, username, port } = new URL(url)
    return protocol === 'https:' && !username && !port && OFFICIAL.includes(hostname)
  } catch {
    return false
  }
}

/** Lit une page officielle. Google choisit parfois une langue au hasard : on demande l'anglais. */
export async function fetchPage(address) {
  const url = new URL(address)
  if (url.hostname.endsWith('cloud.google.com')) url.searchParams.set('hl', 'en')
  return fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20_000) })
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

/** La certification d'un texte : une question PCA commence par « p », une fiche PCA par « faq/gcp- ». */
export const certOf = (id) => (id.startsWith('p') || id.startsWith('faq/gcp-') ? 'pca' : 'sap')
