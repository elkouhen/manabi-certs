// Le CSS ne contient ni couleur, ni taille de texte, ni rayon hors de tokens.css.
import { readdirSync, readFileSync } from 'node:fs'

const dir = new URL('./src/styles/', import.meta.url)
const tokens = new Set(readFileSync(new URL('tokens.css', dir), 'utf8').match(/--[\w-]+(?=:)/g))
const rules = [
  ['couleur', /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i],
  ['taille de texte', /font-size:(?!\s*(var\(|0\.\d+em))[^;]+/],
  ['rayon', /border-radius:(?!\s*(var\(|50%|inherit|0[;\s]|0\.25em))[^;]+/],
]
let bad = 0
const report = (file, line, what, text) => { bad++; console.error(`${file}:${line} ${what} : ${text}`) }
for (const file of readdirSync(dir).filter((f) => f.endsWith('.css') && f !== 'tokens.css')) {
  readFileSync(new URL(file, dir), 'utf8').split('\n').forEach((text, i) => {
    for (const name of text.match(/(?<=var\()--[\w-]+/g) ?? []) if (!tokens.has(name) && !text.includes(`var(${name},`)) report(file, i + 1, 'token inconnu', name)
    if (text.startsWith('.google {')) return // Charte de Google.
    const plain = text.replace(/mask(-image)?:[^;]+;/g, '') // Un masque n'a pas de couleur visible.
    for (const [what, rule] of rules) { const hit = plain.match(rule); if (hit) report(file, i + 1, what, hit[0]) }
  })
}
// La barre du navigateur prend la couleur du fond.
const page = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
for (const color of readFileSync(new URL('tokens.css', dir), 'utf8').match(/--bg: light-dark\((#\w+), (#\w+)\)/).slice(1)) if (!page.includes(`content="${color}"`)) report('index.html', 1, 'theme-color absent', color)
// Contraste du texte : 4,5 au moins, dans les deux thèmes (WCAG AA).
const css = readFileSync(new URL('tokens.css', dir), 'utf8')
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
const pairs = 'ink/bg ink/surface ink/sunken ink/bar soft/bg soft/surface soft/sunken soft/bar action/bg action/surface on-action/action good/bg good/surface bad/bg bad/surface on-good/good-bg on-bad/bad-bg on-note/note on-danger/bad ink/mark on-note/mark on-cert/cert-bg ink/wash on-wash/wash action/wash ink/bg-end soft/bg-end action/bg-end' + [1, 2, 3, 4, 5, 6].map((n) => ` d${n}/surface d${n}/bg`).join('')
const aws = css.slice(css.indexOf(":root[data-cert='sap']"))
const value = (name, cert) => { const find = new RegExp(`--${name}: light-dark\\((#\\w+), (#\\w+)\\)`); return (cert === 'aws' && aws.match(find)) || css.match(find) }
for (const pair of pairs.split(' ')) for (const theme of [1, 2]) for (const cert of ['google', 'aws']) {
  const [text, under] = pair.split('/').map((name) => light(value(name, cert)[theme])).sort((a, b) => b - a)
  const ratio = (text + 0.05) / (under + 0.05)
  if (ratio < 4.5) report('tokens.css', 1, `contraste ${theme === 1 ? 'clair' : 'sombre'} ${cert} de ${pair}`, ratio.toFixed(2))
}
// Le même contraste sur les fonds teintés d'une couleur de domaine : 7 % pour un bloc, 14 % pour un encadré, 22 % pour l'étape ouverte.
const mix = (a, b, part) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * part + parseInt(b.slice(i, i + 2), 16) * (1 - part)).toString(16).padStart(2, '0')).join('')}`
for (const theme of [1, 2]) for (const n of [1, 2, 3, 4, 5, 6]) for (const [part, texts] of [[0.07, ['ink', 'soft', `d${n}`]], [0.14, ['ink']], [0.22, ['ink']]]) for (const name of texts) {
  const under = mix(value(`d${n}`, 'google')[theme], value('surface', 'google')[theme], part)
  const [text, back] = [value(name, 'google')[theme], under].map(light).sort((a, b) => b - a)
  const ratio = (text + 0.05) / (back + 0.05)
  if (ratio < 4.5) report('tokens.css', 1, `contraste ${theme === 1 ? 'clair' : 'sombre'} de ${name} sur d${n} à ${part * 100} %`, ratio.toFixed(2))
}
if (bad) process.exit(1)
console.log('Design system respecté.')
