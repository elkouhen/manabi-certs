import { createContext, useContext, useState } from 'react'
import { isKnown, recordLearning } from './api'
import { Icon } from './Icon'
import { t } from './lang'

type Store = {
  has: (id: string) => boolean
  toggle: (id: string) => void
  /** Vrai pour un élément touché depuis le dernier `settle` : il reste à l'écran, pour pouvoir corriger. */
  touched: (id: string) => boolean
  settle: () => void
}
const Context = createContext<Store | null>(null)
export const useKnown = () => useContext(Context)!

/** Les éléments de la FAQ que l'élève sait : `known` vient du serveur, ses réponses récentes l'emportent. */
export function KnownProvider({ known, children }: { known: string[]; children: React.ReactNode }) {
  const [touched, setTouched] = useState<string[]>([])
  const has = (id: string) => isKnown(id, known)
  function toggle(id: string) {
    void recordLearning(id, !has(id))
    setTouched((old) => [...old, id])
  }
  return <Context value={{ has, toggle, touched: (id) => touched.includes(id), settle: () => setTouched([]) }}>{children}</Context>
}

export function KnowButton({ id, label }: { id: string; label: string }) {
  const { has, toggle } = useKnown()
  return (
    <button className="know" aria-pressed={has(id)} aria-label={t(`Je sais : ${label}`, `I know this: ${label}`)} onClick={() => toggle(id)}>
      <span className="tick"><Icon name="check" /></span>{t('Je sais', 'I know this')}
    </button>
  )
}

/** Tout lire, ou seulement ce qui reste à apprendre. */
export function LearnFilter({ on, left, change }: { on: boolean; left: number; change: (on: boolean) => void }) {
  return (
    <div className="segments learn" role="group" aria-label={t('Éléments affichés', 'Items shown')}>
      <button aria-pressed={!on} onClick={() => change(false)}>{t('Tout', 'All')}</button>
      <button aria-pressed={on} onClick={() => change(true)}>{t(`À apprendre : ${left}`, `To learn: ${left}`)}</button>
    </div>
  )
}
