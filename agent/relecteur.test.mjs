import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { allowed, amend, assemble, certainty, certOf, choose, entries, figures, gather, hash, plain, proven, search, sentences, uncovered } from './relecteur.mjs'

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
  const read = (f) => JSON.parse(readFileSync(new URL(`../questions/${f}.json`, import.meta.url)))
  const all = entries(read('faq'), read('en'))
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
  const texts = [...['d1', 'd2', 'd3', 'd4', 'd5', 'exam', 'pca/questions'].flatMap((f) => read(`questions/${f}`)),
    ...entries({ ...read('questions/faq'), ...read('questions/pca/faq') }, { ...read('questions/en'), ...read('questions/pca/en') })]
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
