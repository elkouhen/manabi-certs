// Ce qu'a coûté une conversation Claude Code et ses agents, en tokens d'entrée équivalents (ordre de grandeur).
//   node agent/cout.mjs [nombre de textes traités]      la conversation la plus récente de ce projet
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const dir = join(homedir(), '.claude/projects', root.replace(/[^a-zA-Z0-9]/g, '-'))
const last = readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => join(dir, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0]
// Écarts de prix habituels entre une entrée simple, l'écriture et la lecture du cache, et la sortie.
const PRICE = { input_tokens: 1, cache_creation_input_tokens: 1.25, cache_read_input_tokens: 0.1, output_tokens: 5 }
function cost(file) {
  const turns = new Map()
  for (const line of readFileSync(file, 'utf8').split('\n').filter(Boolean)) {
    const { message } = JSON.parse(line)
    if (message?.usage) turns.set(message.id, message.usage)
  }
  const sum = (k) => [...turns.values()].reduce((n, u) => n + (u[k] ?? 0) * PRICE[k], 0)
  return { turns: turns.size, total: Object.keys(PRICE).reduce((n, k) => n + sum(k), 0), history: sum('cache_read_input_tokens') }
}
const k = (n) => `${Math.round(n / 1000)} 000`
const own = cost(last), sub = join(last.replace(/\.jsonl$/, ''), 'subagents')
const agents = existsSync(sub) ? readdirSync(sub).filter((f) => f.endsWith('.jsonl')).map((f) => cost(join(sub, f)).total) : []
const total = own.total + agents.reduce((a, b) => a + b, 0), texts = Number(process.argv[2])
console.log(`Conversation : ${k(own.total)} en ${own.turns} échanges, dont ${k(own.history)} pour relire l'historique`)
console.log(`Agents : ${k(total - own.total)} pour ${agents.length}`)
console.log(`Total : ${k(total)}${texts ? `, soit ${Math.round(total / texts)} par texte` : ''}`)
