// Prépare les lots de l'agent Claude « relecteur », garde le corrigé caché jusqu'à ses réponses, et contrôle ses preuves.
//   node agent/lot.mjs creer DOSSIER [--cert pca] [--faq [--service lambda]] [--nombre 40] [--par 10] [--essai]
//   node agent/lot.mjs corrige LOT      montre le corrigé, une fois les réponses écrites
//   node agent/lot.mjs page URL mot...  montre seulement les passages d'une page officielle qui contiennent un des mots
//   node agent/lot.mjs cherche [--google] "mots" ["autres mots"]  cherche des pages avec AWS Knowledge ou Google Developer Knowledge
//   node agent/lot.mjs controle LOT     vérifie les verdicts et leurs citations
//   node agent/lot.mjs bilan DOSSIER    réunit les lots dans un rapport
//   node agent/lot.mjs certitude        recalcule la date et la note de chaque texte, après un changement de contenu
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { allowed, certainty, certOf, choose, entries, fetchPage, hash, OFFICIAL, plain, proven, search, uncovered } from './relecteur.mjs'

const [command, dir, ...args] = process.argv.slice(2)
const option = (name, otherwise) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : otherwise)
const stop = (message) => { console.error(message); process.exit(1) }
const read = (...path) => JSON.parse(readFileSync(join(...path), 'utf8'))
const write = (value, ...path) => writeFileSync(join(...path), `${JSON.stringify(value, null, 1)}\n`)
const root = new URL('..', import.meta.url).pathname
const stateFile = join(root, 'agent/etat.json'), proofFile = join(root, 'agent/preuves.json')
const today = new Date().toISOString().slice(0, 10)
const state = existsSync(stateFile) ? read(stateFile) : {}
const en = { ...read(root, 'questions/en.json'), ...read(root, 'questions/pca/en.json') }
const questions = ['d1', 'd2', 'd3', 'd4', 'd5', 'exam', 'pca/questions'].flatMap((f) => read(root, `questions/${f}.json`))
const faq = entries({ ...read(root, 'questions/faq.json'), ...read(root, 'questions/pca/faq.json') }, en)
const cases = read(root, 'questions/pca/cases.json')
/** Les textes piégés : un fichier par certification. */
const trials = { sap: read(root, 'agent/essai.json'), pca: read(root, 'agent/essai-pca.json') }
const right = (q) => q.options.filter((o) => o.ok).map((o) => o.id)
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x))
if (!dir && command !== 'certitude') stop('Usage : creer, corrige, controle ou bilan, puis un dossier. Ou certitude.')

/** Écrit la date et la note de chaque texte, une ligne par texte, pour l'application. */
function rate(state, proofs) {
  const rows = [...questions, ...faq].map((x) => [x.id, certainty(x, state, proofs)]).sort(([a], [b]) => (a < b ? -1 : 1))
  writeFileSync(join(root, 'questions/verifications.json'), `{\n${rows.map(([id, v]) => `${JSON.stringify(id)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`)
  return rows
}

/** Applique un piège : des remplacements de texte, qui doivent tous s'appliquer. */
function spoil(q, edits) {
  let raw = JSON.stringify(q)
  for (const [from, to] of edits) {
    if (!raw.includes(from)) stop(`Piège périmé pour ${q.id} : ${from}`)
    raw = raw.replaceAll(from, to)
  }
  return { ...JSON.parse(raw), id: q.id }
}
const explained = ({ options, takeaway, twist }) => Object.fromEntries([...options.map((o) => [o.id, o.why]), ['takeaway', takeaway], ['twist', twist]].map(([k, v]) => [k, en[v] ?? v]))
/** Les questions qui s'appuient sur la même page : la FAQ ne doit pas les contredire. */
const neighbours = ({ doc }) => questions.filter((q) => doc && q.doc.split('#')[0] === doc.split('#')[0]).slice(0, 4)
  .map((q) => ({ id: q.id, bonne_reponse: q.options.filter((o) => o.ok).map((o) => `${o.text} (${o.why})`), a_retenir: q.takeaway }))

if (command === 'creer') {
  const onFaq = args.includes('--faq'), cert = option('cert', 'sap')
  if (!trials[cert]) stop(`Certification inconnue : ${cert}`)
  if (existsSync(dir) && readdirSync(dir).length) stop('Ce dossier contient déjà quelque chose.')
  const trial = args.includes('--essai') && trials[cert][onFaq ? 'faq' : 'questions']
  const all = (onFaq ? faq : questions).filter((x) => certOf(x.id) === cert)
  const queue = trial
    ? trial.liste.map((id) => {
        const x = all.find((x) => x.id === id) ?? stop(`Essai périmé : ${id} n'existe plus.`)
        return trial.pieges[id] ? spoil(x, trial.pieges[id].edits) : x
      })
    : choose(all.filter((x) => !option('service') || x.service === option('service')), state, today).slice(0, Number(option('nombre', 40)))
  if (!queue.length) stop('Rien à relire.')
  const size = Number(option('par', 10))
  for (let i = 0; i * size < queue.length; i++) {
    const lot = join(dir, `lot-${i + 1}`), part = queue.slice(i * size, (i + 1) * size)
    mkdirSync(lot, { recursive: true })
    write(onFaq ? part.map((x) => ({ ...x, questions_liees: neighbours(x) }))
      : part.map(({ id, stem, options, case: study }) => ({ id, etude_de_cas: cases.find((c) => c.id === study), stem, options: options.map(({ id, text }) => ({ id, text })) })), lot, 'sujet.json')
    // Pas de traduction dans un essai : son désaccord avec un texte piégé vendrait la mèche.
    write(onFaq || trial ? part : part.map((q) => ({ ...q, anglais: explained(q) })), lot, '.corrige.json')
    console.log(lot)
  }
} else if (command === 'corrige') {
  const questions = read(dir, '.corrige.json')
  if (!questions[0].stem) stop('Un lot de FAQ n\'a pas de corrigé.')
  if (!existsSync(join(dir, 'reponses.json'))) stop("Écris d'abord reponses.json.")
  const answers = read(dir, 'reponses.json')
  const missing = questions.filter((q) => !answers.find((a) => a.id === q.id)?.choice?.length)
  if (missing.length) stop(`Réponses manquantes : ${missing.map((q) => q.id)}`)
  // Figées : ouvrir le corrigé interdit de changer d'avis.
  if (!existsSync(join(dir, '.figees.json'))) write(answers, dir, '.figees.json')
  console.log(JSON.stringify(questions.map(({ id, options, takeaway, twist, doc, anglais }) => ({ id, key: right({ options }), your_choice: answers.find((a) => a.id === id).choice, why: Object.fromEntries(options.map((o) => [o.id, o.why])), takeaway, twist, doc, anglais })), null, 1))
} else if (command === 'cherche') {
  // Les serveurs publics d'AWS et de Google, sans compte. Leurs extraits servent à trouver la page, pas à prouver.
  const google = [dir, ...args].includes('--google')
  const server = google
    ? { url: 'https://developerknowledge.googleapis.com/mcp', name: 'search_documents', ask: (query) => ({ query }), list: (text) => JSON.parse(text).results.map((r) => ({ title: '', url: r.parent.replace(/^documents\//, 'https://'), context: r.content })) }
    : { url: 'https://knowledge-mcp.global.api.aws', name: 'aws___search_documentation', ask: (search_phrase) => ({ search_phrase, limit: 5 }), list: (text) => JSON.parse(text).content.result }
  for (const phrase of [dir, ...args].filter((a) => a !== '--google')) {
    const res = await fetch(server.url, {
      method: 'POST', signal: AbortSignal.timeout(30_000),
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: server.name, arguments: server.ask(phrase) } }),
    }).then((r) => r.text()).catch((e) => `${e}`)
    console.log(`## ${phrase}`)
    try {
      const found = server.list(JSON.parse(res.slice(res.indexOf('{'))).result.content[0].text)
      const pages = new Map(found.filter((f) => f.url && allowed(f.url)).map((f) => [f.url, f]))
      for (const { title, url, context } of [...pages.values()].slice(0, 6)) console.log(`- ${title}\n  ${url}\n  ${(context ?? '').replace(/\s+/g, ' ').slice(0, 300)}`)
    } catch { console.log(`Recherche impossible : ${res.slice(0, 200)}`) }
  }
} else if (command === 'page') {
  if (!allowed(dir)) stop(`Seulement ${OFFICIAL.join(', ')}.`)
  const res = await fetchPage(dir)
  if (!res.ok) stop(`Page illisible : ${res.status}`)
  const found = plain(await res.text()).split('\n').filter((l) => !args.length || args.some((w) => l.toLowerCase().includes(w.toLowerCase())))
  console.log(found.slice(0, 25).map((l) => `- ${l.slice(0, 600)}`).join('\n') || 'Aucun passage.')
  if (found.length > 25) console.log(`${found.length - 25} autres passages : précise les mots.`)
} else if (command === 'controle') {
  const list = read(dir, '.corrige.json'), verdicts = read(dir, 'verdicts.json')
  const answers = list[0].stem ? read(dir, '.figees.json') : null
  const missing = list.filter((x) => !verdicts.some((v) => v.id === x.id && ['ok', 'problem', 'unproven'].includes(v.status)))
  if (missing.length) stop(`Verdicts manquants : ${missing.map((x) => x.id).join(' ; ')}`)
  const pages = new Map()
  const urls = new Set(verdicts.flatMap((v) => v.preuves ?? []).map((p) => p.url?.split('#')[0]).filter((u) => u && allowed(u)))
  await Promise.all([...urls].map(async (url) => {
    const res = await fetchPage(url).catch(() => null)
    if (res?.ok) pages.set(url, plain(await res.text()))
  }))
  const results = list.map((x) => {
    const v = verdicts.find((v) => v.id === x.id), proofs = v.preuves ?? []
    const cited = proofs.filter((p) => proven(p, pages)), lost = proofs.filter((p) => !p.calcul && !proven(p, pages))
    const choice = answers?.find((a) => a.id === x.id).choice, agrees = !answers || same(right(x), choice)
    const reasons = []
    if (v.status !== 'unproven') {
      if (!cited.length) reasons.push('aucune citation retrouvée')
      for (const p of lost) reasons.push(`citation introuvable dans ${p.url || '(aucune page)'} : « ${p.quote ?? ''} »`)
    }
    if (v.status === 'ok') {
      const bare = uncovered(x, [...cited, ...proofs.filter((p) => p.calcul)])
      if (bare.length) reasons.push(`chiffres sans preuve : ${bare.join(', ')}`)
      if (!agrees) reasons.push('réponse à l\'aveugle différente du corrigé')
    }
    if (v.status === 'problem' && !v.termes?.length) reasons.push('termes à chercher ailleurs manquants')
    for (const r of reasons) console.log(`${x.id} : ${r}`)
    const result = v.status === 'unproven' || (v.status === 'ok' ? reasons.length : !cited.length) ? 'a_verifier' : v.status === 'ok' ? 'ok' : 'confirme'
    return { ...v, preuves: cited, result, reasons, ...(answers && { agrees, choice, key: right(x) }), hash: hash(x) }
  })
  write(results, dir, 'resultat.json')
  console.log(['confirme', 'a_verifier', 'ok'].map((r) => `${r} : ${results.filter((x) => x.result === r).length}`).join(', '))
} else if (command === 'bilan') {
  const lots = readdirSync(dir).filter((f) => f.startsWith('lot-')).sort()
  const ready = lots.filter((l) => existsSync(join(dir, l, 'resultat.json')))
  const done = ready.flatMap((l) => read(dir, l, 'resultat.json')).sort((a, b) => a.id.localeCompare(b.id))
  const by = (result) => done.filter((r) => r.result === result)
  const texts = [...questions.map((q) => ({ id: q.id, text: `${JSON.stringify(q)} ${JSON.stringify(explained(q))}` })), ...faq.map((e) => ({ id: e.id, text: JSON.stringify([e.texte, e.traduction]) }))]
  const line = (r) => {
    const found = search(texts, r.termes, r.id)
    return [`### ${r.id}\n`, `- **Constat** (${r.kind || 'sans preuve'}) : ${r.finding || r.reasons.join(' ; ')}`, `- **Correction proposée** : ${r.fix || 'aucune'}`,
      ...r.preuves.map((p) => `- **Preuve** : « ${p.quote} » ${p.url}`),
      ...(r.termes?.length ? [`- **À contrôler aussi** (${r.termes.join(' + ')}) : ${found.slice(0, 15).join(' ; ') || 'rien'}${found.length > 15 ? ` ; et ${found.length - 15} autres` : ''}`] : []),
      ...(r.remarque ? [`- **Remarque** : ${r.remarque}`] : []),
      ...(r.key ? [`- **Réponse à l'aveugle** : ${r.choice} ; corrigé : ${r.key}`] : [])].join('\n') + '\n'
  }
  let report = `# Relecture du ${today}\n\n${done.length} textes relus, ${ready.length} lots sur ${lots.length}.\n\n## Problèmes avec preuve retrouvée (${by('confirme').length})\n\n${by('confirme').map(line).join('\n')}\n## À vérifier (${by('a_verifier').length})\n\n${by('a_verifier').map(line).join('\n')}`
  const noted = by('ok').filter((r) => r.remarque)
  report += `\n## Remarques sur des textes validés (${noted.length})\n\n${noted.map((r) => `- ${r.id} : ${r.remarque}`).join('\n')}\n`
  const traps = args.includes('--essai') ? Object.assign({}, ...Object.values(trials).flatMap((t) => [t.questions.pieges, t.faq.pieges])) : {}
  if (args.includes('--essai')) {
    const inside = done.filter((r) => traps[r.id]), others = done.filter((r) => !traps[r.id])
    const count = (l) => ['confirme', 'a_verifier', 'ok'].map((k) => `${l.filter((r) => r.result === k).length} ${k}`).join(', ')
    report += `\n## Bilan de l'essai\n\n- ${inside.length} pièges : ${count(inside)}.\n- ${others.length} autres textes : ${count(others)}.\n\n${inside.map((r) => `- ${r.id} : ${traps[r.id].erreur} **${r.result}** : ${r.finding || r.reasons.join(' ; ')}`).join('\n')}\n`
  }
  // Un texte piégé n'est pas le vrai : ni son résultat ni ses preuves ne sont gardés. Un texte disparu non plus.
  const alive = new Set(texts.map((t) => t.id)), kept = done.filter((r) => !traps[r.id])
  const proofs = existsSync(proofFile) ? read(proofFile) : {}
  for (const r of kept) {
    state[r.id] = { hash: r.hash, date: today, result: r.result }
    if (r.result === 'ok') proofs[r.id] = r.preuves
    else delete proofs[r.id]
  }
  const tidy = (o) => Object.fromEntries(Object.entries(o).filter(([id]) => alive.has(id)).sort())
  write(tidy(state), stateFile)
  write(tidy(proofs), proofFile)
  rate(tidy(state), tidy(proofs))
  writeFileSync(join(dir, 'rapport.md'), report)
  console.log(join(dir, 'rapport.md'))
} else if (command === 'certitude') {
  const rows = rate(state, read(proofFile))
  for (const cert of ['sap', 'pca']) for (const [name, onFaq] of [['fiches', true], ['questions', false]]) {
    const notes = rows.filter(([id]) => certOf(id) === cert && id.startsWith('faq/') === onFaq).map(([, [, note]]) => note)
    const count = [...new Set(notes)].sort((a, b) => b - a).map((n) => `${notes.filter((x) => x === n).length} à ${n}`)
    console.log(`${cert}, ${notes.length} ${name} : ${count.join(', ')}. Moyenne ${(notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(1)}`)
  }
} else stop(`Commande inconnue : ${command}`)
