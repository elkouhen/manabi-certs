// Prépare les lots de l'agent Claude « relecteur », garde le corrigé caché jusqu'à ses réponses, et contrôle ses preuves.
//   node agent/lot.mjs creer DOSSIER [--nombre 40] [--par 10] [--essai]
//   node agent/lot.mjs corrige LOT      montre le corrigé, une fois les réponses écrites
//   node agent/lot.mjs controle LOT     vérifie les verdicts et leurs citations
//   node agent/lot.mjs bilan DOSSIER    réunit les lots dans un rapport
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { allowed, choose, hash, plain, proven } from './relecteur.mjs'

const [command, dir, ...args] = process.argv.slice(2)
const option = (name, otherwise) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : otherwise)
const stop = (message) => { console.error(message); process.exit(1) }
const read = (...path) => JSON.parse(readFileSync(join(...path), 'utf8'))
const write = (value, ...path) => writeFileSync(join(...path), `${JSON.stringify(value, null, 1)}\n`)
const root = new URL('..', import.meta.url).pathname
const stateFile = join(root, 'agent/etat.json')
const today = new Date().toISOString().slice(0, 10)
const state = existsSync(stateFile) ? read(stateFile) : {}
const right = (q) => q.options.filter((o) => o.ok).map((o) => o.id)
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x))
if (!dir) stop('Usage : creer, corrige, controle ou bilan, puis un dossier.')

/** Applique un piège : des remplacements de texte, qui doivent tous s'appliquer. */
function spoil(q, edits) {
  let raw = JSON.stringify(q)
  for (const [from, to] of edits) {
    if (!raw.includes(from)) stop(`Piège périmé pour ${q.id} : ${from}`)
    raw = raw.replaceAll(from, to)
  }
  return JSON.parse(raw)
}

if (command === 'creer') {
  if (existsSync(dir) && readdirSync(dir).length) stop('Ce dossier contient déjà quelque chose.')
  const all = ['d1', 'd2', 'd3', 'd4', 'd5', 'exam'].flatMap((f) => read(root, `questions/${f}.json`))
  const trial = args.includes('--essai') && read(root, 'agent/essai.json')
  const queue = trial
    ? trial.questions.map((id) => { const q = all.find((x) => x.id === id); return trial.pieges[id] ? spoil(q, trial.pieges[id].edits) : q })
    : choose(all, state, today).slice(0, Number(option('nombre', 40)))
  const size = Number(option('par', 10))
  for (let i = 0; i * size < queue.length; i++) {
    const lot = join(dir, `lot-${i + 1}`), questions = queue.slice(i * size, (i + 1) * size)
    mkdirSync(lot, { recursive: true })
    write(questions.map(({ id, stem, options }) => ({ id, stem, options: options.map(({ id, text }) => ({ id, text })) })), lot, 'sujet.json')
    write(questions, lot, '.corrige.json')
    console.log(lot)
  }
} else if (command === 'corrige') {
  const questions = read(dir, '.corrige.json')
  if (!existsSync(join(dir, 'reponses.json'))) stop("Écris d'abord reponses.json.")
  const answers = read(dir, 'reponses.json')
  const missing = questions.filter((q) => !answers.find((a) => a.id === q.id)?.choice?.length)
  if (missing.length) stop(`Réponses manquantes : ${missing.map((q) => q.id)}`)
  // Figées : ouvrir le corrigé interdit de changer d'avis.
  if (!existsSync(join(dir, '.figees.json'))) write(answers, dir, '.figees.json')
  console.log(JSON.stringify(questions.map(({ id, options, takeaway, twist, doc }) => ({ id, key: right({ options }), your_choice: answers.find((a) => a.id === id).choice, why: Object.fromEntries(options.map((o) => [o.id, o.why])), takeaway, twist, doc })), null, 1))
} else if (command === 'controle') {
  const questions = read(dir, '.corrige.json'), answers = read(dir, '.figees.json'), verdicts = read(dir, 'verdicts.json')
  const missing = questions.filter((q) => !verdicts.some((v) => v.id === q.id && ['ok', 'problem', 'unproven'].includes(v.status)))
  if (missing.length) stop(`Verdicts manquants : ${missing.map((q) => q.id)}`)
  const pages = new Map()
  const urls = new Set(verdicts.map((v) => v.url?.split('#')[0]).filter((u) => u && allowed(u)))
  await Promise.all([...urls].map(async (url) => {
    const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20_000) }).catch(() => null)
    if (res?.ok) pages.set(url, plain(await res.text()))
  }))
  const results = questions.map((q) => {
    const v = verdicts.find((v) => v.id === q.id), choice = answers.find((a) => a.id === q.id).choice, agrees = same(right(q), choice)
    const result = v.status === 'problem' && proven(v, pages) ? 'confirme' : v.status === 'ok' && agrees ? 'ok' : 'a_verifier'
    if (v.status === 'problem' && result !== 'confirme') console.log(`${q.id} : citation introuvable dans ${v.url || '(aucune page)'}`)
    return { ...v, result, agrees, choice, key: right(q), hash: hash(q) }
  })
  write(results, dir, 'resultat.json')
  console.log(['confirme', 'a_verifier', 'ok'].map((r) => `${r} : ${results.filter((x) => x.result === r).length}`).join(', '))
} else if (command === 'bilan') {
  const lots = readdirSync(dir).filter((f) => f.startsWith('lot-')).sort()
  const ready = lots.filter((l) => existsSync(join(dir, l, 'resultat.json')))
  const done = ready.flatMap((l) => read(dir, l, 'resultat.json')).sort((a, b) => a.id.localeCompare(b.id))
  const by = (result) => done.filter((r) => r.result === result)
  const line = (r) => `### ${r.id}\n\n- **Constat** (${r.kind ?? 'désaccord'}) : ${r.finding || "l'agent a choisi une autre réponse, puis validé la nôtre"}\n- **Correction proposée** : ${r.fix || 'aucune'}\n- **Preuve** : ${r.quote ? `« ${r.quote} » ${r.url}` : 'aucune'}\n- **Réponse à l'aveugle** : ${r.choice} ; corrigé : ${r.key}\n`
  let report = `# Relecture du ${today}\n\n${done.length} questions relues, ${ready.length} lots sur ${lots.length}.\n\n## Problèmes avec preuve retrouvée (${by('confirme').length})\n\n${by('confirme').map(line).join('\n')}\n## À vérifier (${by('a_verifier').length})\n\n${by('a_verifier').map(line).join('\n')}`
  if (args.includes('--essai')) {
    const traps = read(root, 'agent/essai.json').pieges
    const inside = done.filter((r) => traps[r.id]), others = done.filter((r) => !traps[r.id]), flagged = (l) => l.filter((r) => r.result !== 'ok').length
    report += `\n## Bilan de l'essai\n\nPièges repérés : ${flagged(inside)} sur ${inside.length}. Autres questions signalées : ${flagged(others)} sur ${others.length}.\n\n${inside.map((r) => `- ${r.id} : ${traps[r.id].erreur} **${r.result}** : ${r.finding || ''}`).join('\n')}\n`
  } else {
    for (const r of done) state[r.id] = { hash: r.hash, date: today, result: r.result }
    write(Object.fromEntries(Object.entries(state).sort()), stateFile)
  }
  writeFileSync(join(dir, 'rapport.md'), report)
  console.log(join(dir, 'rapport.md'))
} else stop(`Commande inconnue : ${command}`)
