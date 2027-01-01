// Prépare la relecture des textes de FAQ notés sous 8, avec leurs preuves déjà choisies par le script.
//   node agent/faibles.mjs DOSSIER SERVICE...     un lot par service, puis un agent relecteur-faq par lot
//   node agent/faibles.mjs DOSSIER --questions [--cert pca] [--par 20]     les questions, puis un agent relecteur par lot
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { certOf, content, entries, fetchPage, fields, gather, plain, sentences } from './relecteur.mjs'

const [dir, ...services] = process.argv.slice(2)
const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'))
const faq = entries(content('faq'), content('en'))
const scores = read('questions/verifications.json'), kept = read('agent/preuves.json')
if (dir && services[0] === '--questions') { await questions(); process.exit() }
const unknown = services.filter((s) => !faq.some((x) => x.service === s))
if (!dir || !services.length || unknown.length) {
  console.error(unknown.length ? `Services inconnus : ${unknown.join(', ')}` : 'Usage : node agent/faibles.mjs DOSSIER SERVICE...')
  process.exit(1)
}

for (const service of services) {
  const all = faq.filter((x) => x.service === service), weak = all.filter((x) => (scores[x.id]?.[1] ?? 0) < 8)
  if (!weak.length) { console.log(`${service} : aucun texte sous 8`); continue }
  const urls = [...new Set(all.map((x) => x.doc?.split('#')[0]).filter(Boolean))], pages = []
  // Huit pages AWS à la fois, deux pages Google : au-delà, Google cesse de répondre.
  const at = certOf(all[0].id) === 'pca' ? 2 : 8
  for (let i = 0; i < urls.length; i += at) await Promise.all(urls.slice(i, i + at).map(async (url) => {
    const res = await fetchPage(url).catch(() => null)
    if (!res?.ok) return console.log(`page illisible : ${url}`)
    for (const quote of sentences(plain(await res.text()))) if (quote.length > 35 && quote.length < 420) pages.push({ url, quote })
  }))
  const lot = gather(weak, pages, kept)
  const path = join(dir, `lot-${service}`)
  mkdirSync(path, { recursive: true })
  for (const file of ['sujet.json', '.corrige.json']) writeFileSync(join(path, file), JSON.stringify(lot, null, 1))
  console.log(`${path} : ${lot.length} textes, ${lot.reduce((n, x) => n + x.passages.length, 0)} passages`)
}

/** Les preuves viennent des pages des questions et des citations déjà retrouvées pour la FAQ. Elles restent cachées avec le corrigé. */
async function questions() {
  const option = (name, otherwise) => (services.includes(name) ? services[services.indexOf(name) + 1] : otherwise)
  const cert = option('--cert', 'sap'), size = Number(option('--par', 20)), en = content('en')
  const weak = content('questions').filter((q) => certOf(q.id) === cert && (scores[q.id]?.[1] ?? 0) < 8)
  const pool = Object.entries(kept).filter(([id]) => certOf(id) === cert).flatMap(([, proofs]) => proofs).filter((p) => p.quote).map(({ url, quote }) => ({ url: url.split('#')[0], quote }))
  const urls = [...new Set(weak.map((q) => q.doc.split('#')[0]))], at = cert === 'pca' ? 2 : 12
  for (let i = 0; i < urls.length; i += at) await Promise.all(urls.slice(i, i + at).map(async (url) => {
    const res = await fetchPage(url).catch(() => null)
    if (!res?.ok) return console.log(`page illisible : ${url}`)
    for (const quote of sentences(plain(await res.text()))) if (quote.length > 35 && quote.length < 420) pool.push({ url, quote })
  }))
  const unique = [...new Map(pool.map((p) => [p.quote, p])).values()]
  const full = gather(weak.map((q) => ({ ...q, ...fields(q, en) })), unique, kept, 14)
  for (let i = 0; i * size < weak.length; i++) {
    const path = join(dir, `lot-${String(i + 1).padStart(2, '0')}`), part = full.slice(i * size, (i + 1) * size)
    mkdirSync(path, { recursive: true })
    writeFileSync(join(path, 'sujet.json'), JSON.stringify(part.map(({ id, stem, options }) => ({ id, stem, options: options.map(({ id, text }) => ({ id, text })) })), null, 1))
    writeFileSync(join(path, '.corrige.json'), JSON.stringify(part.map(({ texte, traduction, ...q }) => ({ ...q, anglais: Object.fromEntries(Object.entries(traduction).filter(([k]) => !/^(stem|texte_)/.test(k))) })), null, 1))
    console.log(`${path} : ${part.length} questions, ${part.reduce((n, x) => n + x.passages.length, 0)} passages`)
  }
}
