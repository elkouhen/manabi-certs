import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { api, type Access, type Dashboard } from './api'
import { activate, certOf, CERTS, type Cert } from './certs'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { replace, tabOf } from './nav'
import { Sheet } from './Sheet'
import { t } from './lang'

const KEY = 'eclaircie.cert'
const stored = (): Cert => {
  try {
    const kept = localStorage.getItem(KEY)
    return kept && Object.keys(CERTS).includes(kept) ? (kept as Cert) : 'sap'
  } catch {
    return 'sap'
  }
}

type Choice = {
  cert: Cert
  choose: (next: Cert) => void
}
const Context = createContext<Choice>({ cert: 'sap', choose: () => {} })
export const useCert = () => useContext(Context)

/** Certification affichée. */
export function CertProvider({ access, children }: { access: Access | null; children: ReactNode }) {
  const [wanted, setWanted] = useState(stored)
  // Sur un autre appareil, la dernière certification choisie revient.
  const [known, setKnown] = useState<Cert | null>(null)
  if (access && known === null) {
    setKnown(access.cert)
    // Une certification que la base ne connaît pas n'est choisie que sur cet appareil : elle y reste.
    if (access.cert !== wanted && !CERTS[wanted].faqOnly) setWanted(access.cert)
  }
  function choose(next: Cert) {
    try {
      localStorage.setItem(KEY, next)
    } catch { /* navigation privée : le choix dure le temps de la visite */ }
    setWanted(next)
    // La page d'un service de l'autre certification n'a plus lieu d'être : retour à la liste.
    const here = location.hash.replace(/^#\/?/, '')
    if (certOf(here) && certOf(here) !== next) replace(tabOf(here), 'fade', false, true)
    // Un compte qui finit de charger après ce choix ne doit pas l'annuler.
    setKnown(next)
    // Hors connexion, le choix reste sur cet appareil.
    if (!CERTS[next].faqOnly) api('cert', 'PUT', { cert: next }).catch(() => {})
  }
  activate(wanted)
  return <Context value={{ cert: wanted, choose }}>{children}</Context>
}

// Après un changement, la page est remplacée : le nouveau bouton reprend le focus.
let changed = false

/** Nom de la certification en haut des pages. Un appui permet d'en changer. */
export function CertSwitch() {
  const { cert, choose } = useCert()
  const [asking, setAsking] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    // Le bouton existe en haut des pages et dans le menu du grand écran : seul celui qu'on voit reprend le focus.
    if (!changed || !button.current?.offsetParent) return
    button.current.focus({ preventScroll: true })
    changed = false
  }, [])
  return (
    <>
      <button ref={button} className="cert" aria-haspopup="dialog" onClick={() => setAsking(true)}
        aria-label={t(`${CERTS[cert].name}, changer de certification`, `${CERTS[cert].name}, change certification`)}>{CERTS[cert].name}<Icon name="down" /></button>
      {asking && (
        <Sheet box={sheet} label={t('Ta certification', 'Your certification')} onClose={() => setAsking(false)}>
          <h2>{t('Ta certification', 'Your certification')}</h2>
          <CertList cert={cert} pick={(next) => {
            sheet.current?.close()
            if (next === cert) return
            changed = true
            choose(next)
            scrollTo(0, 0)
          }} />
          <button className="link" onClick={() => sheet.current?.close()}>{t('Fermer', 'Close')}</button>
        </Sheet>
      )}
    </>
  )
}

/** Où en est une certification : préparation et examen. */
function useProgress(cert: Cert) {
  const { data } = useLoad<Dashboard>('dashboard', false, cert)
  if (!data) return '…'
  const left = data.exam_date ? daysUntil(data.exam_date) : -1
  return t(`${data.readiness} % de préparation`, `${data.readiness}% ready`) + (left > 0 ? t(`, examen dans ${plural(left, 'jour')}`, `, exam in ${plural(left, 'day')}`) : '')
}

const FAQ_ONLY = t('FAQ seulement, en préparation', 'FAQs only, in preparation')

function CertList({ cert, pick }: { cert: Cert; pick: (next: Cert) => void }) {
  return <Options cert={cert} pick={pick} notes={{ sap: useProgress('sap'), pca: useProgress('pca'), cca: FAQ_ONLY }} />
}

/** Premier lancement : l'élève dit ce qu'il prépare. Inutile s'il a déjà commencé l'autre certification. */
export function FirstChoice() {
  const { cert, choose } = useCert()
  const other = useLoad<Dashboard>('dashboard', false, cert === 'sap' ? 'pca' : 'sap').data
  if (other?.domains.some((d) => d.seen > 0)) return null
  return (
    <section className="first-choice" aria-labelledby="first-choice">
      <h3 id="first-choice">{t('Quelle certification prépares-tu ?', 'Which certification are you preparing for?')}</h3>
      <Options cert={cert} notes={{ sap: CERTS.sap.title, pca: CERTS.pca.title, cca: FAQ_ONLY }} pick={(next) => {
        if (next === cert) return
        changed = true
        choose(next)
      }} />
    </section>
  )
}

function Options({ cert, notes, pick }: { cert: Cert; notes: Record<Cert, string>; pick: (next: Cert) => void }) {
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
