import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { allowed, amend, assemble, certainty, certOf, choose, content, entries, figures, gather, hash, plain, proven, search, sentences, uncovered, GUIDE } from './relecteur.mjs'

const DOC = 'https://docs.aws.amazon.com/x.html'
const lot = (...args) => execFileSync('node', [new URL('lot.mjs', import.meta.url).pathname, ...args], { encoding: 'utf8', stdio: 'pipe' })
const Q = { id: 'q', stem: 'S?', options: [] }

test('ordre : modifiées et nouvelles, puis anciennes ; récentes ignorées', () => {
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((id) => ({ ...Q, id }))
  const state = { a: { hash: hash(a), date: '2026-12-01' }, b: { hash: hash(b), date: '2026-01-01' }, c: { hash: 'autre', date: '2026-12-24' } }
  assert.deepEqual(choose([a, b, c, d], state, '2026-12-25').map((q) => q.id), ['c', 'd', 'b'])
})
test('adresses, texte et preuve', () => {
  assert.ok(allowed(DOC) && !allowed('https://docs.aws.amazon.com.evil.io/') && !allowed('http://aws.amazon.com/') && !allowed('https://a@aws.amazon.com/'))
  assert.equal(plain('<nav>n</nav><main><p>It&#39;s &amp; <b>ok</b></p></main>'), "<main>It's & ok".replace('<main>', ''))
  assert.ok(!proven({ url: DOC, quote: 'too short' }, new Map([[DOC, 'too short']])))
})
test('preuve : citation exacte acceptée, inventée refusée', () => {
  const pages = new Map([[DOC, 'The slow start duration is between 30 and 900 seconds.']])
  assert.ok(proven({ url: `${DOC}#a`, quote: 'slow start duration is between 30 and 900 seconds' }, pages))
  assert.ok(!proven({ url: DOC, quote: 'slow start duration is between 30 and 3600 seconds' }, pages))
})
test('lot : corrigé caché jusqu’aux réponses, qui sont ensuite figées', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'lots-')), 'l'), one = join(dir, 'lot-1')
  lot('creer', dir, '--essai', '--par', '40')
  const subject = readFileSync(join(one, 'sujet.json'), 'utf8')
  assert.ok(!/"(ok|why|takeaway|doc)"/.test(subject))
  assert.throws(() => lot('corrige', one))
  const answer = (choice) => writeFileSync(join(one, 'reponses.json'), JSON.stringify(JSON.parse(subject).map(({ id }) => ({ id, choice: [choice] }))))
  answer('a')
  assert.match(lot('corrige', one), /"key"/)
  answer('b')
  lot('corrige', one)
  assert.ok(!readFileSync(join(one, '.figees.json'), 'utf8').includes('"b"'))
  assert.throws(() => lot('creer', dir))
})
test('chiffres : une seule écriture, noms ignorés', () => {
  assert.deepEqual(figures('1 769,5 Mo, 3 500 par S3 et AES-256, un /28, 99,99 % ; 3,600 seconds, 5 puis 50, 30 à 900.'), ['1769.5', '3500', '28', '99.99', '3600', '5', '50', '30', '900'])
})
test('un « ok » doit prouver ses chiffres, sauf ceux de l’énoncé', () => {
  const q = { ...Q, stem: '35 accounts', options: [{ text: 'A', why: '35 consoles, 90 jours au plus' }], takeaway: '', twist: '' }
  assert.deepEqual(uncovered(q, []), ['90'])
  assert.deepEqual(uncovered(q, [{ claim: 'gardé 90 jours' }]), [])
  assert.deepEqual(uncovered({ texte: { value: '1 769 Mo' } }, []), ['1769'])
})
test('la même erreur est cherchée partout, tous les termes ensemble', () => {
  const texts = [{ id: 'a', text: 'Lambda, 15 minutes' }, { id: 'b', text: 'SQS, 15 minutes' }, { id: 'c', text: "lambda s'arrête à 15 minutes" }]
  assert.deepEqual(search(texts, ['Lambda', '15 minutes'], 'a'), ['c'])
  assert.deepEqual(search(texts, []), [])
})
test('FAQ : identifiants uniques et traduction jointe', () => {
  const all = entries(content('faq'), content('en'))
  assert.equal(new Set(all.map((e) => e.id)).size, all.length)
  assert.ok(all.length > 2000 && all.every((e) => Object.keys(e.traduction).length === Object.keys(e.texte).length))
})
test('contrôle FAQ : sans preuve, un « ok » passe à vérifier ; les pièges ne se voient pas', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'lots-')), 'l'), one = join(dir, 'lot-1')
  lot('creer', dir, '--faq', '--essai', '--par', '40')
  const subject = JSON.parse(readFileSync(join(one, 'sujet.json'), 'utf8'))
  assert.ok(subject.length === 40 && subject.every((e) => !('erreur' in e || 'edits' in e)))
  writeFileSync(join(one, 'verdicts.json'), JSON.stringify(subject.map(({ id }) => ({ id, status: 'ok' }))))
  assert.match(lot('controle', one), /confirme : 0, a_verifier : 40, ok : 0/)
  assert.ok(existsSync(join(one, 'resultat.json')))
})
test('Google Cloud : sites officiels et certification d’un texte', () => {
  assert.ok(allowed('https://docs.cloud.google.com/iam/docs/overview') && !allowed('https://docs.cloud.google.com.evil.io/') && !allowed('https://medium.com/google-cloud'))
  assert.deepEqual(['p1-01', 'pe1-01', 'faq/gcp-iam/intro', 'd1-01', 'e1-01', 'faq/iam/intro'].map(certOf), ['pca', 'pca', 'pca', 'sap', 'sap', 'sap'])
})
test('certitude : une preuve sur le texte exact vaut plus qu’une preuve sur l’ancien', () => {
  const q = { ...Q, id: 'a' }, note = (result, proofs = [], h = hash(q)) => certainty(q, { a: { hash: h, date: '2026-12-25', result } }, { a: proofs })
  assert.deepEqual(note('ok', [{ quote: 'x' }, { quote: 'y' }]), ['2026-12-25', 9, 'ok'])
  assert.deepEqual([note('ok', [{ quote: 'x' }, { calcul: '1 + 1' }]), note('ok'), note('ok', [1, 2], 'x'), note('confirme', [], 'x'), note('ecrit'), note('a_verifier'), note('confirme')].map(([, n]) => n), [8, 6, 5, 6, 5, 3, 1])
  assert.equal(note('ecrit', [{ quote: 'x' }])[1], 7)
  assert.deepEqual(certainty(q, {}, {}), [null, 2, 'jamais'])
  assert.deepEqual(choose([q], { a: { hash: hash(q), date: '2026-12-25', result: 'ecrit' } }, '2026-12-26'), [q])
})
test('certitude : le fichier suit le contenu (sinon : node agent/lot.mjs certitude)', () => {
  const read = (f) => JSON.parse(readFileSync(new URL(`../${f}.json`, import.meta.url)))
  const texts = [...content('questions'), ...entries(content('faq'), content('en'))]
  const state = read('agent/etat'), proofs = read('agent/preuves')
  assert.deepEqual(read('questions/verifications'), Object.fromEntries(texts.map((x) => [x.id, certainty(x, state, proofs)])))
})
test('écrire depuis les preuves : un chiffre absent des passages est refusé', () => {
  const passages = { 1.1: { url: DOC, text: 'You can include up to five layers per function.' }, 1.2: { url: DOC, text: 'Memory goes from 128 MB to 10,240 MB.' } }
  const draft = (a, p, calcul) => ({ intro: { intro: 'I', en: { intro: 'E' }, p: ['1.1'] }, objects: [], numbers: [], architectures: [], items: [{ part: 'retenir', q: 'Q ?', a, en: { q: 'Q?', a: 'A' }, p, calcul }] })
  const good = assemble('x', draft('10 240 Mo', ['1.2']), passages)
  assert.deepEqual([good.faults, good.words, good.faq.items], [[], { I: 'E', 'Q ?': 'Q?', '10 240 Mo': 'A' }, [{ part: 'retenir', q: 'Q ?', a: '10 240 Mo' }]])
  assert.equal(good.proofs['faq/x/items/Q ?'][0].quote, passages['1.2'].text)
  assert.match(assemble('x', draft('5 layers', ['1.1']), passages).faults[0], /chiffres absents des passages : 5/)
  assert.deepEqual(assemble('x', draft('5 layers', ['1.1'], 'five = 5'), passages).faults, [])
  assert.match(assemble('x', draft('A', ['9.9']), passages).faults[0], /passage manquant/)
})
test('passages : phrases entières, et cases de tableau avec leur ligne d’avant', () => {
  assert.deepEqual(sentences('You can run code without managing servers. It scales by itself when traffic grows.\nMemory allocated to one function\n10,240 MB'),
    ['You can run code without managing servers.', 'It scales by itself when traffic grows.', 'Memory allocated to one function 10,240 MB'])
  assert.deepEqual(sentences('_jsx(_components.p, { children: "one two three four" })\nClaude reads the file before it edits it.'), ['Claude reads the file before it edits it.'])
})

test('les passages joints couvrent le texte, citations gardées d\'abord', () => {
  const x = { id: 'a', doc: `${DOC}#part`, traduction: { what: 'A failover makes a running full load fail' } }
  const page = ['Unrelated words about billing invoices and taxes.', 'A failover interrupts the full load that is running.', 'A failover interrupts the load.'].map((quote) => ({ url: DOC, quote }))
  const [{ passages }] = gather([x], page, { a: [{ url: DOC, quote: 'Kept.' }, { calcul: '2 = two' }] }, 1)
  assert.deepEqual(passages, [{ n: 1, url: DOC, quote: 'Kept.' }, { n: 2, url: DOC, quote: page[1].quote }])
})

test('une correction s\'applique dans les deux langues, ou dit pourquoi non', () => {
  const x = { texte: { what: 'Après 15 minutes.', flow: ['a'] }, traduction: { what: 'After 15 minutes.', flow: ['a'] } }
  const good = amend(x, 'Voir la page.\nwhat | 15 minutes | 30 $& minutes | 15 minutes | 30 $& minutes')
  assert.deepEqual([good.errors, good.texte.what, good.traduction.what, x.texte.what], [[], 'Après 30 $& minutes.', 'After 30 $& minutes.', 'Après 15 minutes.'])
  for (const fix of [undefined, 'texte libre', 'what | absent | b | 15 | 30', 'flow | a | b | a | b', 'what | 15 | 30 | 15 | 20']) assert.equal(amend(x, fix).errors.length, 1, fix)
})

test('certification Claude : sites officiels et format des fiches, que l\'application ne charge pas encore', () => {
  assert.ok(allowed('https://platform.claude.com/docs/en/x') && allowed('https://code.claude.com/docs/en/x') && !allowed('https://code.claude.com.evil.io/') && !allowed('https://claude.com/blog'))
  assert.equal(certOf('faq/cca-loop/intro'), 'cca')
  const read = (name) => JSON.parse(readFileSync(new URL(`../questions/cca/${name}.json`, import.meta.url), 'utf8'))
  const [topics, faq, en, coverage] = ['topics', 'faq', 'en', 'coverage'].map(read), size = (s) => [...s].length
  const shared = Object.assign({}, ...['sap', 'pca'].map((c) => JSON.parse(readFileSync(new URL(`../questions/${c}/en.json`, import.meta.url), 'utf8'))))
  const between = (s, min, max, where) => assert.ok(size(s) >= min && size(s) <= max, `${where} : ${size(s)} signes, ${s}`)
  // Un nom technique est le même dans les deux langues : il n'a pas de ligne dans en.json.
  const english = (s) => { const t = en[s] ?? shared[s] ?? (size(s) <= 40 && /^[\x20-\x7e]+$/.test(s) ? s : ''); assert.ok(t, `sans traduction : ${s}`); return t }
  assert.deepEqual(Object.keys(faq).sort(), topics.map((t) => t.id).sort())
  // Les 30 compétences du guide de l'examen ont chacune un sujet.
  const skills = [7, 5, 6, 6, 6].flatMap((n, i) => Array.from({ length: n }, (_, j) => `${i + 1}.${j + 1}`))
  assert.deepEqual(Object.keys(coverage).sort(), skills.sort())
  assert.ok(Object.values(coverage).every((ids) => ids.length && ids.every((id) => id in faq)))
  for (const { id, name, group, keywords } of topics) {
    [name, group, keywords].forEach(english)
    const f = faq[id]
    between(f.intro, 60, 180, id)
    english(f.intro)
    for (const [kind, least] of [['items', 20], ['objects', 20], ['numbers', 5], ['architectures', 3]]) assert.ok(f[kind].length >= least, `${id} : ${kind}`)
    for (const part of ['choisir', 'assembler', 'retenir']) assert.ok(f.items.some((i) => i.part === part), `${id} : ${part}`)
    const labels = [...f.objects.map((o) => o.name), ...f.items.map((i) => i.q), ...f.numbers.map((n) => n.what), ...f.architectures.map((a) => a.name)]
    for (const l of labels) assert.ok(size(l) <= 300 && !l.includes('\u00a0'), l)
    assert.equal(new Set(labels.map(english)).size, labels.length, `${id} : deux textes anglais identiques`)
    const groups = f.objects.map((o) => o.group).filter((g, i, all) => g !== all[i - 1])
    assert.equal(new Set(groups).size, groups.length, `${id} : une famille est coupée en deux`)
    groups.forEach(english)
    for (const o of f.objects) { between(o.what, 15, 170, o.name); assert.ok(Buffer.byteLength(o.more) >= 150, o.name); [o.what, o.more].forEach(english) }
    for (const i of f.items) { assert.ok(i.q.endsWith(' ?'), i.q); between(i.a, 20, 220, i.q); english(i.a) }
    for (const n of f.numbers) { between(n.value, 1, 24, n.what); between(n.what, 15, 110, n.value) }
    for (const a of f.architectures) { assert.ok(a.flow.length >= 3 && a.flow.length <= 6); a.flow.forEach((s) => between(s, 1, 48, a.name)); between(a.what, 40, 170, a.name); english(a.what) }
  }
})

test('certification Claude : questions en préparation, que l\'application ne charge pas', () => {
  const read = (name) => JSON.parse(readFileSync(new URL(`../questions/cca/${name}.json`, import.meta.url), 'utf8'))
  const { cases, questions } = read('preparation'), coverage = read('coverage'), faq = read('faq')
  assert.deepEqual(read('questions'), [], 'une question dans questions.json est visible dans l\'application')
  // Une question au moins pour chacune des 30 compétences, et trois au moins par scénario.
  assert.deepEqual([...new Set(questions.map((q) => q.task))].sort(), Object.keys(coverage).sort())
  for (const { id } of cases) assert.ok(questions.filter((q) => q.case === id).length >= 3, id)
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length)
  for (const q of questions) {
    const words = q.stem.split(/\s+/).length, right = q.options.filter((o) => o.ok)
    assert.match(q.id, new RegExp(`^cca-d${q.domain}-\\d\\d$`))
    assert.ok(q.task.startsWith(`${q.domain}.`) && cases.some((c) => c.id === q.case), q.id)
    assert.ok(q.topics.length && q.topics.every((t) => t in faq && coverage[q.task].includes(t)), `${q.id} : sujet`)
    assert.ok(words >= 50 && words <= 135, `${q.id} : ${words} mots`)
    assert.ok(q.options.length === 4 && right.length === 1 && new Set(q.options.map((o) => o.id)).size === 4, q.id)
    assert.ok(q.options.every((o) => o.text.split(/\s+/).length >= 8), `${q.id} : réponse trop courte`)
    assert.ok(q.clues.length >= 1 && q.clues.length <= 3 && q.clues.every((c) => q.stem.includes(c)), `${q.id} : indices`)
    assert.ok(q.twist.startsWith('Et ') && q.twist.includes(' ? '), `${q.id} : variante`)
    for (const fr of [q.topic, q.takeaway, q.twist, ...q.options.map((o) => o.why)]) assert.ok(q.en[fr], `${q.id} : sans traduction : ${fr}`)
    assert.ok(q.preuves.some((p) => p.quote) && q.preuves.every((p) => p.calcul || p.url === GUIDE || allowed(p.url)), `${q.id} : preuves`)
    assert.deepEqual(uncovered(q, q.preuves), [], `${q.id} : chiffres sans preuve`)
  }
  const longest = questions.filter((q) => q.options.reduce((a, b) => (b.text.length > a.text.length ? b : a)).ok).length
  assert.ok(longest * 3 <= questions.length, `la bonne réponse est la plus longue ${longest} fois`)
})
