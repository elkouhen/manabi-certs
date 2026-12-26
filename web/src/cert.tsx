import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { api, type Access, type Dashboard } from './api'
import { activate, CERTS, type Cert } from './certs'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { t } from './lang'

const KEY = 'eclaircie.cert'
const stored = (): Cert => {
  try {
    return localStorage.getItem(KEY) === 'pca' ? 'pca' : 'sap'
  } catch {
    return 'sap'
  }
}

type Choice = {
  cert: Cert
  choose: (next: Cert) => void
  /** L'élève peut changer de certification. */
  open: boolean
  /** Google Cloud a du contenu. */
  ready: boolean
}
const Context = createContext<Choice>({ cert: 'sap', choose: () => {}, open: false, ready: false })
export const useCert = () => useContext(Context)

/** Certification affichée. Tant que Google Cloud est en préparation, `open` réserve le choix à l'administrateur. */
export function CertProvider({ access, children }: { access: Access | null; children: ReactNode }) {
  const open = access?.admin ?? false
  const [wanted, setWanted] = useState(stored)
  // Sur un autre appareil, la dernière certification choisie revient.
  const [known, setKnown] = useState<Cert | null>(null)
  if (open && access && known === null) {
    setKnown(access.cert)
    if (access.cert !== wanted) setWanted(access.cert)
  }
  function choose(next: Cert) {
    try {
      localStorage.setItem(KEY, next)
    } catch { /* navigation privée : le choix dure le temps de la visite */ }
    setWanted(next)
    // Hors connexion, le choix reste sur cet appareil.
    api('cert', 'PUT', { cert: next }).catch(() => {})
  }
  const cert = open ? wanted : 'sap'
  activate(cert)
  return <Context value={{ cert, choose, open, ready: access?.pca ?? false }}>{children}</Context>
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
        aria-label={t(`${CERTS[cert].name}, changer de certification`, `${CERTS[cert].name}, change certification`)}>{CERTS[cert].name}<Icon name="down" /></button>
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

/** Où en est une certification : préparation et examen. */
function useProgress(cert: Cert) {
  const { data } = useLoad<Dashboard>('dashboard', false, cert)
  if (!data) return '…'
  if (!data.plan.total) return t('Contenu en préparation', 'Content in preparation')
  const left = data.exam_date ? daysUntil(data.exam_date) : -1
  return t(`${data.readiness} % de préparation`, `${data.readiness}% ready`) + (left > 0 ? t(`, examen dans ${plural(left, 'jour')}`, `, exam in ${plural(left, 'day')}`) : '')
}

function CertList({ cert, pick }: { cert: Cert; pick: (next: Cert) => void }) {
  const notes = { sap: useProgress('sap'), pca: useProgress('pca') }
  return (
    <ul className="tile list certs">
      {(Object.keys(CERTS) as Cert[]).map((c) => (
        <li key={c}>
          <button aria-current={c === cert ? 'true' : undefined} onClick={() => pick(c)}>
            <span><strong>{CERTS[c].name}</strong><span className="soft">{notes[c]}</span></span>
            {c === cert && <Icon name="check" />}
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Accueil : les révisions qui attendent dans l'autre certification. */
export function Elsewhere() {
  const { open, ready } = useCert()
  return open && ready ? <Waiting /> : null
}

function Waiting() {
  const { cert, choose } = useCert()
  const other = cert === 'sap' ? 'pca' : 'sap'
  const plan = useLoad<Dashboard>('dashboard', false, other).data?.plan
  const due = plan ? plan.cards + plan.questions : 0
  if (!due) return null
  return (
    <button className="tile glass session quiet" onClick={() => { choose(other); scrollTo(0, 0) }}>
      <span>
        <span className="tile-title">{CERTS[other].name}</span>
        {t(plural(due, "révision t'attend", "révisions t'attendent"), `${plural(due, 'review')} waiting`)}
      </span>
      <span className="round"><Icon name="arrow" /></span>
    </button>
  )
}
