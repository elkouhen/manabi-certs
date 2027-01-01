// Outils de la relecture : ordre de passage, lecture d'une page officielle, contrôle des preuves.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// La traduction et les passages joints à un texte n'entrent pas dans son empreinte.
export const hash = ({ anglais, passages, ...q }) => createHash('sha256').update(JSON.stringify(q)).digest('hex').slice(0, 16)

/** Les modifiées et les jamais lues d'abord, puis les plus anciennes au-delà du délai. */
export function choose(questions, state, today, days = 90) {
  const limit = new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10)
  const age = (q) => (state[q.id]?.hash === hash(q) && state[q.id].result !== 'ecrit' ? state[q.id].date : '')
  return questions.filter((q) => age(q) <= limit).sort((a, b) => age(a).localeCompare(age(b)))
}

export const CERTS = ['sap', 'pca', 'cca']
const json = (file) => JSON.parse(readFileSync(new URL(`../questions/${file}.json`, import.meta.url), 'utf8'))
/** Un même fichier de contenu, réuni pour toutes les certifications : une liste, ou un dictionnaire. */
export function content(name) {
  const all = CERTS.map((cert) => json(`${cert}/${name}`))
  return Array.isArray(all[0]) ? all.flat() : Object.assign({}, ...all)
}

const KINDS = { services: 'name', numbers: 'what', items: 'q', objects: 'name', architectures: 'name' }
/** Chaque élément de la FAQ, avec sa traduction et un identifiant qui survit à un changement d'ordre. */
export function entries(faq, en) {
  const english = (v) => (Array.isArray(v) ? v.map(english) : en[v] ?? v)
  const entry = (id, service, nature, doc, texte) =>
    ({ id, service, nature, doc, texte, traduction: Object.fromEntries(Object.entries(texte).map(([k, v]) => [k, english(v)])) })
  return Object.entries(faq).flatMap(([service, topic]) => [
    entry(`faq/${service}/intro`, service, 'intro', topic.doc, { intro: topic.intro }),
    ...Object.entries(KINDS).flatMap(([nature, key]) => (topic[nature] ?? []).map(({ doc, part, group, groups, service: _, customer_side, ...texte }) =>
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
  const same = seen.hash === hash(x), quotes = (proofs[x.id] ?? []).filter((p) => p.quote).length
  const [score, status] = seen.result === 'ok' ? (same ? [quotes > 1 ? 9 : quotes ? 8 : 6, 'ok'] : [5, 'modifie'])
    : seen.result === 'confirme' ? (same ? [1, 'doute'] : [6, 'corrige'])
    : seen.result === 'ecrit' ? (same ? [quotes ? 7 : 5, 'ecrit'] : [4, 'modifie'])
    : [3, 'doute']
  return [seen.date, score, status]
}

/** Les textes qui contiennent tous les termes : là où la même erreur peut se cacher. */
export function search(texts, terms, except) {
  const wanted = (terms ?? []).map((t) => t.toLowerCase()).filter(Boolean)
  return wanted.length ? texts.filter(({ id, text }) => id !== except && wanted.every((t) => text.toLowerCase().includes(t))).map(({ id }) => id) : []
}

export const OFFICIAL = ['docs.aws.amazon.com', 'aws.amazon.com', 'docs.cloud.google.com', 'cloud.google.com',
  'platform.claude.com', 'code.claude.com', 'www.anthropic.com', 'modelcontextprotocol.io']
/** Le guide de l'examen Claude Certified Architect. Un PDF, que `fetchPage` ne sait pas lire : `dossier --guide` prend son texte. */
export const GUIDE = 'https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1798161298/Claude_Certified_Architect_-_Foundations_Exam_Guide_v1.2.pdf'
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

/** Les phrases d'une page qui peuvent servir de preuve : six mots au moins, sans doublon ni code de la page (celle de Claude Code en contient). Un chiffre seul dans une case de tableau garde la ligne d'avant. */
export function sentences(page) {
  const lines = page.split('\n').map((l) => l.trim()).filter(Boolean), words = (s) => norm(s).split(' ').length
  const rows = lines.map((l, i) => (words(l) < 6 && /\d/.test(l) && i ? `${lines[i - 1]} ${l}` : ''))
  return [...new Set(lines.flatMap((l, i) => [...l.split(/(?<=[.!?]) (?=[A-Z])/), rows[i]]))].filter((s) => words(s) >= 6 && s.length <= 700 && !/_jsxs?\(|compiledSource/.test(s))
}

const NATURES = { services: 'name', objects: 'name', items: 'q', numbers: 'what', architectures: 'name' }
/**
 * Un service écrit à partir de ses passages. Chaque élément du brouillon porte `en` (ses traductions, par champ), `p` (les
 * numéros des passages qui le prouvent) et, au besoin, `calcul` (d'où vient un chiffre que la page écrit autrement).
 * Rend la FAQ sans ces champs, les traductions, les preuves par identifiant et la liste de ce qui manque.
 */
export function assemble(service, draft, passages) {
  const words = {}, proofs = {}, faults = []
  const take = (id, { en = {}, p = [], calcul, ...e }) => {
    for (const [k, v] of Object.entries(en)) [].concat(e[k]).forEach((fr, i) => { if ([].concat(v)[i] !== fr) words[fr] = [].concat(v)[i] })
    const found = p.map((n) => passages[n]).filter(Boolean)
    if (!found.length || found.length < p.length) faults.push(`${id} : passage manquant`)
    const known = new Set(figures([...found.map((f) => f.text), calcul ?? ''].join('\n')))
    const { doc, group, groups, service: _, part, ...texte } = e
    const bare = figures(Object.values(texte).flat().filter((t) => typeof t === 'string').join('\n')).filter((n) => !known.has(n))
    if (bare.length) faults.push(`${id} : chiffres absents des passages : ${bare.join(', ')}`)
    proofs[id] = [...found.map((f) => ({ claim: e.name ?? e.q ?? e.what ?? 'intro', url: f.url, quote: f.text })), ...(calcul ? [{ claim: calcul, calcul }] : [])]
    return e
  }
  const { intro, ...rest } = draft
  const faq = { ...rest, intro: take(`faq/${service}/intro`, intro).intro }
  for (const [nature, key] of Object.entries(NATURES)) if (draft[nature]) faq[nature] = draft[nature].map((e) => take(`faq/${service}/${nature}/${e[key]}`, e))
  return { faq, words, proofs, faults }
}

/** La certification d'un texte : une question PCA commence par « p », une fiche PCA par « faq/gcp- », un texte Claude par « cca- » ou « faq/cca- ». */
export const certOf = (id) => (/^(faq\/)?cca-/.test(id) ? 'cca' : id.startsWith('p') || id.startsWith('faq/gcp-') ? 'pca' : 'sap')

const COMMON = new Set('the a an of to in and or is are for with on that this it its your you by from as at be can not no only one do does then than when if each per have has use uses used using into which them they what how why aws amazon google cloud'.split(' '))
const roots = (s) => [...new Set((s.toLowerCase().match(/[a-z0-9@.-]+/g) ?? []).map((w) => w.replace(/[.-]+$/, '').replace(/(ies|es|s|ed|ing)$/, '')).filter((w) => w.length > 1 && !COMMON.has(w)))]
/**
 * Joint à chaque texte ses citations déjà gardées, puis les phrases officielles les plus proches de sa version anglaise.
 * Un mot rare compte plus, et chaque phrase choisie doit apporter des mots pas encore couverts.
 */
export function gather(list, sentences, kept = {}, most = 9) {
  const pool = sentences.map((p) => ({ ...p, words: roots(p.quote) })), seen = {}
  for (const p of pool) for (const w of p.words) seen[w] = (seen[w] ?? 0) + 1
  return list.map((x) => {
    const wanted = new Set(roots(Object.values(x.traduction).flat().join(' '))), left = new Set(wanted), home = x.doc?.split('#')[0]
    const near = pool.filter((p) => p.url === home || p.words.filter((w) => wanted.has(w)).length > 2)
    const score = (p) => p.words.filter((w) => wanted.has(w)).reduce((n, w) => n + Math.log(1 + pool.length / seen[w]) * (left.has(w) ? 1 : 0.25), 0)
      / (1 + p.words.length / 40) * (p.url === home ? 1.4 : 1)
    const chosen = []
    while (chosen.length < most) {
      const [best] = near.filter((p) => !chosen.includes(p)).map((p) => [p, score(p)]).reduce((a, b) => (b[1] > a[1] ? b : a), [null, 0])
      if (!best) break
      chosen.push(best)
      for (const w of best.words) left.delete(w)
    }
    const all = [...(kept[x.id] ?? []).filter((p) => p.quote), ...chosen]
    return { ...x, passages: [...new Map(all.map(({ url, quote }) => [quote, { url, quote }])).values()].map((p, i) => ({ n: i + 1, ...p })) }
  })
}

/** Une question vue comme une fiche : explications a, b…, takeaway et twist traduits ; énoncé (stem) et options (texte_a…) en anglais seulement. */
export function fields({ stem, options, takeaway, twist }, en) {
  const texte = { ...Object.fromEntries(options.map((o) => [o.id, o.why])), takeaway, twist }
  const english = { stem, ...Object.fromEntries(options.map((o) => [`texte_${o.id}`, o.text])) }
  return { texte: { ...texte, ...english }, traduction: { ...Object.fromEntries(Object.entries(texte).map(([k, v]) => [k, en[v] ?? v])), ...english } }
}

/** Applique à une fiche les lignes « CHAMP | ancien français | nouveau | ancien anglais | nouveau ». Rend aussi ce qui l'empêche. */
export function amend({ texte, traduction }, fix) {
  const next = { texte: { ...texte }, traduction: { ...traduction }, errors: [] }
  const lines = (fix ?? '').split('\n').map((l) => l.trim().split(' | '))
    .map((l) => (l.length === 3 && /^(stem|texte_)/.test(l[0]) ? [l[0], l[1], l[2], l[1], l[2]] : l)).filter((l) => l.length === 5)
  if (!lines.length) next.errors.push('aucune ligne « champ | français | français | anglais | anglais »')
  for (const [label, fr, newFr, en, newEn] of lines) {
    const field = label.trim().split(' ').at(-1)
    if (typeof texte[field] !== 'string') { next.errors.push(`champ inconnu : ${label}`); continue }
    if (next.texte[field].split(fr).length !== 2 || next.traduction[field].split(en).length !== 2) { next.errors.push(`${field} : ancien texte introuvable ou répété`); continue }
    next.texte[field] = next.texte[field].replace(fr, () => newFr)
    next.traduction[field] = next.traduction[field].replace(en, () => newEn)
    if (String(figures(next.texte[field]).sort()) !== String(figures(next.traduction[field]).sort())) next.errors.push(`${field} : chiffres différents en français et en anglais`)
  }
  return next
}
