// Applique les corrections prouvées des relecteurs de FAQ, après `lot.mjs controle` et `lot.mjs bilan`.
//   node agent/corriger.mjs DOSSIER     modifie la FAQ, puis prépare la seconde relecture dans DOSSIER/suite
// Chaque correction est une ligne de `fix` : CHAMP | ancien français | nouveau français | ancien anglais | nouvel anglais
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { amend, certOf } from './relecteur.mjs'

const dir = process.argv[2]
if (!dir) { console.error('Usage : node agent/corriger.mjs DOSSIER'); process.exit(1) }
const json = (...path) => JSON.parse(readFileSync(join(...path), 'utf8'))
const file = (cert, name) => new URL(`../questions/${cert === 'pca' ? 'pca/' : ''}${name}.json`, import.meta.url)
const lots = readdirSync(dir).filter((l) => l.startsWith('lot-') && existsSync(join(dir, l, 'resultat.json')))
const files = {}, fixed = [], refused = []
const swap = (url, before, after) => {
  const text = files[url] ?? readFileSync(url, 'utf8')
  if (text.split(before).length !== 2) return `texte trouvé ${text.split(before).length - 1} fois dans ${url.pathname.split('/questions/')[1]}`
  files[url] = text.replace(before, () => after)
}

for (const lot of lots) for (const r of json(dir, lot, 'resultat.json')) {
  if (r.status !== 'problem') continue
  const x = json(dir, lot, 'sujet.json').find((s) => s.id === r.id), cert = certOf(x.id), s = JSON.stringify
  const next = r.result === 'confirme' ? amend(x, r.fix) : { errors: ['preuve non retrouvée'] }
  const errors = [...next.errors]
  if (!errors.length) for (const field of Object.keys(x.texte)) {
    const [fr, en, newFr, newEn] = [x.texte[field], x.traduction[field], next.texte[field], next.traduction[field]]
    if (fr === newFr && en === newEn) continue
    errors.push(...[swap(file(cert, 'faq'), s(fr), s(newFr)), swap(file(cert, 'en'), `${s(fr)}: ${s(en)}`, `${s(newFr)}: ${s(newEn)}`)].filter(Boolean))
  }
  if (errors.length) refused.push(`${x.id} : ${errors.join(' ; ')}`)
  else fixed.push({ ...x, texte: next.texte, traduction: next.traduction, passages: r.preuves.map(({ url, quote }, i) => ({ n: i + 1, url, quote })) })
}

// Tout ou rien : une correction refusée se règle dans verdicts.json, puis `controle` et cette commande repassent.
if (refused.length) { console.error(`Rien n'est modifié. À régler :\n${refused.join('\n')}`); process.exit(1) }
if (!fixed.length) { console.log('Aucune correction à appliquer.'); process.exit() }
for (const [url, text] of Object.entries(files)) writeFileSync(new URL(url), text)
mkdirSync(join(dir, 'suite/lot-1'), { recursive: true })
for (const name of ['sujet.json', '.corrige.json']) writeFileSync(join(dir, 'suite/lot-1', name), JSON.stringify(fixed, null, 1))
console.log(`${fixed.length} textes corrigés. Seconde relecture : ${join(dir, 'suite/lot-1')}`)
console.log(execFileSync('node', [new URL('lot.mjs', import.meta.url).pathname, 'certitude'], { encoding: 'utf8' }).trim())
