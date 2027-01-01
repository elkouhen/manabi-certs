// Applique les corrections prouvées des relecteurs, fiches ou questions, après `lot.mjs controle` et `lot.mjs bilan`.
//   node agent/corriger.mjs DOSSIER     modifie le contenu, puis prépare la seconde relecture dans DOSSIER/suite
// Chaque correction est une ligne de `fix` : CHAMP | ancien français | nouveau français | ancien anglais | nouvel anglais
// L'énoncé (stem) et les options (texte_a) n'existent qu'en anglais : CHAMP | ancien | nouveau
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { amend, certOf, content, fields } from './relecteur.mjs'

const dir = process.argv[2]
if (!dir) { console.error('Usage : node agent/corriger.mjs DOSSIER'); process.exit(1) }
const json = (...path) => JSON.parse(readFileSync(join(...path), 'utf8'))
const file = (cert, name) => new URL(`../questions/${cert}/${name}.json`, import.meta.url)
const lots = readdirSync(dir).filter((l) => l.startsWith('lot-') && existsSync(join(dir, l, 'resultat.json')))
const files = {}, fixed = [], refused = [], words = content('en')
const swap = (url, before, after) => {
  const text = files[url] ?? readFileSync(url, 'utf8')
  if (text.split(before).length !== 2) return `texte trouvé ${text.split(before).length - 1} fois dans ${url.pathname.split('/questions/')[1]}`
  files[url] = text.replace(before, () => after)
}
/** La question corrigée, sous sa forme d'origine. */
function question(q, { texte, traduction }) {
  const anglais = Object.fromEntries(Object.entries(traduction).filter(([k]) => !/^(stem|texte_)/.test(k)))
  return { ...q, stem: texte.stem, options: q.options.map((o) => ({ ...o, text: texte[`texte_${o.id}`], why: texte[o.id] })), takeaway: texte.takeaway, twist: texte.twist, anglais }
}

for (const lot of lots) for (const r of json(dir, lot, 'resultat.json')) {
  if (r.status !== 'problem') continue
  const found = json(dir, lot, '.corrige.json').find((s) => s.id === r.id), cert = certOf(found.id), s = JSON.stringify
  const x = found.stem ? { ...found, ...fields(found, words) } : found, main = found.stem ? 'questions' : 'faq'
  const next = r.result === 'confirme' ? amend(x, r.fix) : { errors: ['preuve non retrouvée'] }
  const errors = [...next.errors]
  if (!errors.length) for (const field of Object.keys(x.texte)) {
    const [fr, en, newFr, newEn] = [x.texte[field], x.traduction[field], next.texte[field], next.traduction[field]]
    if (fr === newFr && en === newEn) continue
    errors.push(...[swap(file(cert, main), s(fr), s(newFr)), !/^(stem|texte_)/.test(field) && swap(file(cert, 'en'), `${s(fr)}: ${s(en)}`, `${s(newFr)}: ${s(newEn)}`)].filter(Boolean))
  }
  if (errors.length) refused.push(`${x.id} : ${errors.join(' ; ')}`)
  else fixed.push({ ...(found.stem ? question(found, next) : { ...x, texte: next.texte, traduction: next.traduction }), passages: r.preuves.map(({ url, quote }, i) => ({ n: i + 1, url, quote })) })
}

// Tout ou rien : une correction refusée se règle dans verdicts.json, puis `controle` et cette commande repassent.
if (refused.length) { console.error(`Rien n'est modifié. À régler :\n${refused.join('\n')}`); process.exit(1) }
if (!fixed.length) { console.log('Aucune correction à appliquer.'); process.exit() }
for (const [url, text] of Object.entries(files)) writeFileSync(new URL(url), text)
mkdirSync(join(dir, 'suite/lot-1'), { recursive: true })
const blind = fixed.map((x) => (x.stem ? { id: x.id, stem: x.stem, options: x.options.map(({ id, text }) => ({ id, text })) } : x))
for (const [name, list] of [['sujet.json', blind], ['.corrige.json', fixed]]) writeFileSync(join(dir, 'suite/lot-1', name), JSON.stringify(list, null, 1))
console.log(`${fixed.length} textes corrigés. Seconde relecture : ${join(dir, 'suite/lot-1')}`)
console.log(execFileSync('node', [new URL('lot.mjs', import.meta.url).pathname, 'certitude'], { encoding: 'utf8' }).trim())
