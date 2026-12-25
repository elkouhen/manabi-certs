import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { allowed, choose, hash, plain, proven } from './relecteur.mjs'

const DOC = 'https://docs.aws.amazon.com/x.html'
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
  const lot = (...args) => execFileSync('node', [new URL('lot.mjs', import.meta.url).pathname, ...args], { encoding: 'utf8', stdio: 'pipe' })
  const dir = join(mkdtempSync(join(tmpdir(), 'lots-')), 'l'), one = join(dir, 'lot-1')
  lot('creer', dir, '--essai', '--par', '20')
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
