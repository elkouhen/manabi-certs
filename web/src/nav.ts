import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { active, sheet } from './certs'

// La navigation d'une application mobile, au-dessus de l'historique du navigateur :
// - revenir rend la page là où on l'avait laissée ;
// - le bouton « retour » d'une page et celui du téléphone font la même chose ;
// - chaque onglet se souvient de sa page ;
// - une feuille ouverte compte pour une étape : revenir la ferme, sans quitter la page.

type Kind = 'forward' | 'back' | 'fade'
/** `open` : les blocs dépliés, par leur `data-id`, sinon par leur rang. Un filtre change les rangs. */
type Place = { y: number; open: (number | string)[] }
type Mark = { at: number; layer?: true }
type Saved = { entries: string[]; places: Record<string, Place>; tabs: Record<string, string> }

const KEY = 'eclaircie.nav'
const read = () => location.hash.replace(/^#\/?/, '')
const mark = () => history.state as Mark | null
const here = (state: Mark) => history.replaceState(state, '')
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Une série de questions ou de cartes, un examen : on n'y revient pas, on en sort. */
const activity = (to: string) => /^(session|cartes|examen\/)/.test(to)

/** L'onglet d'une page. L'accueil est la chaîne vide. */
export function tabOf(to: string) {
  const page = to.split('/')[0]!
  return page === 'domaines' ? 'sujets' : page === 'programme' ? (sheet().noExam ? '' : 'examen') : page === 'parcours' ? '' : page === 'admin' || page === 'apropos' ? 'profil' : page
}

let route = read()
let saved: Saved = { entries: [route], places: {}, tabs: {} }
let at = 0
let kept = false
let settling = () => {}
const watchers = new Set<() => void>()
const watch = (fn: () => void) => { watchers.add(fn); return () => void watchers.delete(fn) }

// Le navigateur rendrait la position avant que la page soit là.
history.scrollRestoration = 'manual'
try {
  const old = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Saved | null
  const state = mark()
  // Page rechargée : l'historique est le même, la position aussi.
  if (old && state && old.entries[state.at] === route) {
    saved = old
    at = state.at
    if (!activity(route)) settle(old.places[route])
  }
} catch { /* navigation privée : la mémoire dure le temps de la page */ }
here({ at })

function persist() {
  try { sessionStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* idem */ }
}

/** Avant de quitter une page : où elle en est, et l'onglet qui la montrait. */
function remember() {
  if (activity(route)) return
  const open = [...document.querySelectorAll('main details')].flatMap((d, i) => ((d as HTMLDetailsElement).open ? [(d as HTMLDetailsElement).dataset.id ?? i] : []))
  saved.places[route] = { y: scrollY, open }
  if (tabOf(route)) saved.tabs[`${active()}:${tabOf(route)}`] = route
}
addEventListener('pagehide', () => { remember(); persist() })

/** Rend la position, même si le contenu arrive un peu après. Le premier geste de l'élève l'emporte. */
function settle(place?: Place) {
  settling()
  const { y, open } = place ?? { y: 0, open: [] }
  const root = document.documentElement
  const put = () => {
    const all = [...document.querySelectorAll<HTMLDetailsElement>('main details')]
    const found = open.map((k) => (typeof k === 'number' ? all[k] : all.find((d) => d.dataset.id === k)))
    for (const d of found) if (d) d.open = true
    // Un bloc nommé peut manquer pour de bon, masqué par un filtre : la page est là dès qu'un autre l'est.
    const ready = open.every((k, i) => found[i] || (typeof k === 'string' && all.some((d) => d.dataset.id)))
    scrollTo(0, y)
    return Math.abs(scrollY - y) < 2 && ready
  }
  root.dataset.settling = ''
  const done = put()
  const stop = () => {
    delete root.dataset.settling
    seen.disconnect()
    clearTimeout(late)
    for (const e of ['touchstart', 'wheel', 'keydown', 'mousedown']) removeEventListener(e, stop)
    settling = () => {}
  }
  const seen = new ResizeObserver(() => { if (put()) stop() })
  const late = setTimeout(stop, done ? 60 : 4000)
  settling = stop
  if (done) return
  for (const e of ['touchstart', 'wheel', 'keydown', 'mousedown']) addEventListener(e, stop, { passive: true })
  seen.observe(document.body)
}

/** Une page prend la place de l'autre. `keep` : elle revient là où elle était. */
function show(next: string, kind: Kind, keep: boolean, still = false) {
  remember()
  const place = keep && !activity(next) ? saved.places[next] : undefined
  const change = () => {
    route = next
    kept = keep
    flushSync(() => watchers.forEach((fn) => fn()))
    settle(place)
  }
  persist()
  if (still || !document.startViewTransition || calm()) return change()
  document.documentElement.dataset.nav = kind
  // Une page qui en chasse une autre en plein mouvement l'interrompt : ce n'est pas une erreur.
  document.startViewTransition(change).ready.catch(() => {})
}

// Un retour demandé par l'application s'anime. Celui du système a déjà son mouvement : on ne le double pas.
let ours = false
let drawn = false
addEventListener('popstate', (e) => {
  drawn = 'hasUAVisualTransition' in PopStateEvent.prototype ? (e as PopStateEvent & { hasUAVisualTransition: boolean }).hasUAVisualTransition : true
  if (layer) {
    const { close } = layer
    layer = null
    close()
  } else if (mark()?.layer) {
    // Feuille déjà fermée : cette étape n'existe plus.
    history.back()
  }
})
addEventListener('hashchange', () => {
  const next = read()
  const state = mark()
  if (state) {
    const kind = state.at < at ? 'back' : 'forward'
    at = state.at
    show(next, kind, true, drawn && !ours)
  } else {
    // Un lien suivi : une nouvelle étape, et ce qui était devant disparaît.
    saved.entries.splice(++at, Infinity, next)
    here({ at })
    show(next, 'forward', false)
  }
  ours = false
})

/** Prend la place de la page affichée, sans étape de plus. `still` : tout de suite, sans mouvement. */
export function replace(to: string, kind: Kind = 'fade', keep = false, still = false) {
  if (mark()?.layer) at++
  layer = null
  saved.entries.splice(at, Infinity, to)
  history.replaceState({ at }, '', `#/${to}`)
  show(to, kind, keep, still)
}

/** Revient à une page : par l'historique si elle est juste derrière, sinon en prenant la place de celle-ci. */
function up(to: string) {
  const steps = [1, 2].find((n) => saved.entries[at - n] === to)
  if (!steps || mark()?.layer) return replace(to, 'back', true)
  ours = true
  history.go(-steps)
}

function go(to: string) {
  if (to === route) return
  if (saved.entries[at - 1] === to) return up(to)
  // Une série finie ne reste pas dans l'historique : revenir ne la relance pas.
  if (/^(session|cartes)/.test(route)) return saved.entries[at - 2] === to ? up(to) : replace(to, activity(to) ? 'forward' : 'back', !activity(to))
  if (mark()?.layer) return replace(to, 'forward')
  location.hash = `/${to}`
}

/** Onglet touché : sa dernière page. Déjà ouvert : le haut de la page, puis la liste. */
function openTab(to: string) {
  if (tabOf(route) === to && !activity(route)) {
    if (scrollY > 8) return scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })
    return route === to ? undefined : up(to)
  }
  const last = to ? saved.tabs[`${active()}:${to}`] ?? to : to
  remember()
  saved.entries.splice(at + 1, Infinity, last)
  history.pushState({ at: at + 1 }, '', `#/${last}`)
  at++
  show(last, 'fade', to !== '')
}

// Les liens qui ne sont pas un simple pas en avant disent ce qu'ils font : `data-nav`.
addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[data-nav]')
  if (!link) return
  e.preventDefault()
  const to = link.hash.replace(/^#\/?/, '')
  const how = link.dataset.nav
  if (how === 'tab') openTab(to)
  else if (to === route) return
  else if (how === 'up') up(to)
  else replace(to, how === 'next' ? 'forward' : how === 'previous' ? 'back' : 'fade')
})

/** La page affichée est-elle retrouvée, plutôt qu'ouverte ? */
export const returning = () => kept

export function useRoute(): [string, (to: string) => void] {
  return [useSyncExternalStore(watch, () => route), go]
}

/** À la déconnexion : rien ne passe d'un compte à l'autre. */
export function forgetPlaces() {
  saved = { entries: saved.entries, places: {}, tabs: {} }
  persist()
}

// Une seule feuille à la fois.
let layer: { close: () => void } | null = null
/** Une feuille s'ouvre : `close` sera appelé si l'élève revient en arrière. Rend de quoi la retirer. */
export function openLayer(close: () => void) {
  const mine = { close }
  layer = mine
  if (!mark()?.layer) history.pushState({ at, layer: true }, '')
  return () => {
    if (layer !== mine) return
    layer = null
    // Un instant plus tard : la page a pu changer, ou la feuille se rouvrir.
    setTimeout(() => { if (!layer && mark()?.layer) history.back() })
  }
}
