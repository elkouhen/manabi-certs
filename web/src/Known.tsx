import { createContext, useContext, useReducer, useSyncExternalStore } from 'react'
import { isKnown, recordLearning } from './api'
import { plural } from './hooks'
import { Icon } from './Icon'
import { t } from './lang'

// Un seul choix pour toute l'application, gardé sur l'appareil : ce qui est su est masqué, sauf demande.
const KEY = 'eclaircie.sus'
const stored = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
let shown = stored()
const watchers = new Set<() => void>()
const watch = (fn: () => void) => { watchers.add(fn); return () => void watchers.delete(fn) }
function showKnown(on: boolean) {
  shown = on
  try {
    if (on) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch { /* navigation privée : le choix dure le temps de la page */ }
  watchers.forEach((fn) => fn())
}
// Choisi dans un autre onglet.
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { shown = stored(); watchers.forEach((fn) => fn()) } })
const useShowKnown = () => useSyncExternalStore(watch, () => shown)

type Store = {
  has: (id: string) => boolean
  toggle: (id: string) => void
  /** Su, donc retiré de la page. */
  masked: (e: { id: string }) => boolean
}
const Context = createContext<Store | null>(null)
export const useKnown = () => useContext(Context)!

/** Les éléments de la FAQ que l'élève sait : `known` vient du serveur, ses réponses récentes l'emportent. */
export function KnownProvider({ known, children }: { known: string[]; children: React.ReactNode }) {
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  const all = useShowKnown()
  const has = (id: string) => isKnown(id, known)
  function toggle(id: string) {
    void recordLearning(id, !has(id))
    redraw()
  }
  return <Context value={{ has, toggle, masked: ({ id }) => !all && has(id) }}>{children}</Context>
}

export function KnowButton({ id, label }: { id: string; label: string }) {
  const { has, toggle } = useKnown()
  return (
    <button className="know" aria-pressed={has(id)} aria-label={t(`Je sais : ${label}`, `I know this: ${label}`)} onClick={() => toggle(id)}>
      <span className="tick"><Icon name="check" /></span>{t('Je sais', 'I know this')}
    </button>
  )
}

/** L'interrupteur commun à toutes les FAQ. */
export function KnownSwitch() {
  const all = useShowKnown()
  return (
    <label className="switch show-known">
      <input type="checkbox" checked={all} onChange={(e) => showKnown(e.target.checked)} />
      {t('Afficher ce que je sais', 'Show what I know')}
    </label>
  )
}

/** Ce qui manque à l'écran, et pourquoi. `all` : il ne reste rien d'autre. */
export function HiddenNote({ count, all }: { count: number; all?: boolean }) {
  if (!count) return null
  return (
    <p className="hidden-note" tabIndex={-1}>
      {all && <strong>{t('Tu sais tout ici.', 'You know everything here.')}</strong>}
      {t(plural(count, 'élément su, masqué', 'éléments sus, masqués'), `${plural(count, 'known item')} hidden`)}
    </p>
  )
}
