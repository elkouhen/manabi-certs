import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Dashboard } from './api'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { t } from './lang'

export type Cert = 'sap' | 'pca'
const CERTS = { sap: 'AWS SAP-C03', pca: 'Google Cloud PCA' } as const
const KEY = 'eclaircie.cert'
const stored = (): Cert => {
  try {
    return localStorage.getItem(KEY) === 'pca' ? 'pca' : 'sap'
  } catch {
    return 'sap'
  }
}

type Choice = { cert: Cert; choose: (next: Cert) => void; open: boolean }
const Context = createContext<Choice>({ cert: 'sap', choose: () => {}, open: false })
export const useCert = () => useContext(Context)

/** Certification affichée. Tant que Google Cloud est en préparation, `open` réserve le choix à l'administrateur. */
export function CertProvider({ open, children }: { open: boolean; children: ReactNode }) {
  const [wanted, setWanted] = useState(stored)
  function choose(next: Cert) {
    try {
      localStorage.setItem(KEY, next)
    } catch { /* navigation privée : le choix dure le temps de la visite */ }
    setWanted(next)
  }
  return <Context value={{ cert: open ? wanted : 'sap', choose, open }}>{children}</Context>
}

// Après un changement, la page est remplacée : le nouveau bouton reprend le focus.
let changed = false

/** Nom de la certification en haut des pages. Un appui permet d'en changer. */
export function CertSwitch() {
  const { cert, choose, open } = useCert()
  const [asking, setAsking] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (changed) button.current?.focus({ preventScroll: true })
    changed = false
  }, [])
  useEffect(() => { if (asking) sheet.current?.showModal() }, [asking])
  if (!open) return null
  return (
    <>
      <button ref={button} className="cert" aria-haspopup="dialog" onClick={() => setAsking(true)}
        aria-label={t(`${CERTS[cert]}, changer de certification`, `${CERTS[cert]}, change certification`)}>{CERTS[cert]}<Icon name="down" /></button>
      {asking && (
        <dialog ref={sheet} className="sheet" aria-label={t('Ta certification', 'Your certification')} onClose={() => setAsking(false)}>
          <h2>{t('Ta certification', 'Your certification')}</h2>
          <CertList cert={cert} pick={(next) => {
            sheet.current?.close()
            if (next === cert) return
            changed = true
            choose(next)
            scrollTo(0, 0)
          }} />
          <button className="link" onClick={() => sheet.current?.close()}>{t('Fermer', 'Close')}</button>
        </dialog>
      )}
    </>
  )
}

function CertList({ cert, pick }: { cert: Cert; pick: (next: Cert) => void }) {
  const { data } = useLoad<Dashboard>('dashboard')
  const left = data?.exam_date ? daysUntil(data.exam_date) : -1
  const progress = data && t(`${data.readiness} % de préparation`, `${data.readiness}% ready`) + (left > 0 ? t(`, examen dans ${plural(left, 'jour')}`, `, exam in ${plural(left, 'day')}`) : '')
  const notes = { sap: progress ?? '…', pca: t('Contenu en préparation', 'Content in preparation') }
  return (
    <ul className="tile list certs">
      {(Object.keys(CERTS) as Cert[]).map((c) => (
        <li key={c}>
          <button aria-current={c === cert ? 'true' : undefined} onClick={() => pick(c)}>
            <span><strong>{CERTS[c]}</strong><span className="soft">{notes[c]}</span></span>
            {c === cert && <Icon name="check" />}
          </button>
        </li>
      ))}
    </ul>
  )
}
