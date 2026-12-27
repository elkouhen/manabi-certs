// Prépare la relecture des textes de FAQ notés sous 8, avec leurs preuves déjà choisies par le script.
//   node agent/faibles.mjs DOSSIER SERVICE...     un lot par service, puis un agent relecteur-faq par lot
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { certOf, entries, fetchPage, gather, plain, sentences } from './relecteur.mjs'

const [dir, ...services] = process.argv.slice(2)
const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'))
const faq = entries({ ...read('questions/faq.json'), ...read('questions/pca/faq.json') }, { ...read('questions/en.json'), ...read('questions/pca/en.json') })
const scores = read('questions/verifications.json'), kept = read('agent/preuves.json')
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
