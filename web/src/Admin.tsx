import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import { daysUntil, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'
import { Scores } from './Scores'
import { Sheet } from './Sheet'
import { WantedList } from './Wanted'
import { Compact } from './ui'
import { locale, percent, t } from './lang'

type Account = { id: string; email: string | null; created_at: string; last_day: string | null; suspended: boolean; is_admin: boolean; readiness: number }
type Report = { id: number; email: string; question_id: string; message: string; created_at: string; stem: string | null }

const PAGE = 50
const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' })

function lastSeen(day: string | null) {
  if (!day) return t("N'a pas encore répondu", 'No answers yet')
  const ago = -daysUntil(day)
  return ago <= 0 ? t("Actif aujourd'hui", 'Active today') : ago === 1 ? t('Actif hier', 'Active yesterday') : t(`Actif il y a ${ago} jours`, `Active ${ago} days ago`)
}

/** Console d'administration. La base refuse ces données à tout autre compte. */
export function Admin() {
  const heading = useRef<HTMLHeadingElement>(null)
  return (
    <main className="page">
      <Compact title={t('Administration', 'Administration')} back={{ to: 'profil', label: t('Profil', 'Profile') }} under={heading} />
      <a className="back" data-nav="up" href="#/profil">{t('Profil', 'Profile')}</a>
      <h1 ref={heading}>{t('Administration', 'Administration')}</h1>
      <WantedList />
      <Scores />
      <Reports />
      <Users />
    </main>
  )
}

function Reports() {
  const { data, error, reload } = useLoad<Report[]>('admin/reports')
  const [failed, setFailed] = useState<string | null>(null)
  if (error) return <p className="error" role="alert">{error}</p>
  if (!data) return null
  return (
    <section>
      <h2>{t('Signalements', 'Reports')}</h2>
      {failed && <p className="error" role="alert">{failed}</p>}
      {!data.length ? <p className="lead">{t('Aucun signalement en attente.', 'No reports waiting.')}</p> : (
        <ul className="tile list">
          {data.map((r) => (
            <li key={r.id} className="report">
              <p>{r.message}</p>
              <details><summary className="soft">Question {r.question_id}, {t('par', 'by')} {r.email}</summary><p lang="en">{r.stem ?? t('Cette question a été retirée.', 'This question has been removed.')}</p></details>
              <button className="mini" onClick={() => api(`admin/reports/${r.id}`, 'DELETE').then(reload, (e: Error) => setFailed(e.message))}>{t('Marquer comme traité', 'Mark as handled')}</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Users() {
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  useEffect(() => {
    const wait = setTimeout(() => { setSearch(typed.trim()); setPage(0) }, 300)
    return () => clearTimeout(wait)
  }, [typed])
  const { data, error, reload } = useLoad<{ users: Account[]; total: number }>(`admin/users?search=${encodeURIComponent(search)}&page=${page}`)
  const [doomed, setDoomed] = useState<Account | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const act = (request: Promise<unknown>) => {
    setFailed(null)
    void request.then(reload, (e: Error) => setFailed(e.message))
  }
  if (error) return <Retry message={error} retry={reload} />
  return (
    <section aria-busy={!data}>
      <h2 className="between"><span>{t('Utilisateurs', 'Users')}</span>{data && data.total > 0 && <span>{data.total}</span>}</h2>
      <label className="search">
        <Icon name="search" />
        <input type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t('Chercher une adresse', 'Search for an address')} aria-label={t('Chercher une adresse', 'Search for an address')} />
      </label>
      {failed && <p className="error" role="alert">{failed}</p>}
      {data && !data.users.length && <p className="lead" role="status">{page ? t('Fin de la liste.', 'End of the list.') : t('Aucun compte avec cette adresse.', 'No account with this address.')}</p>}
      {data && data.users.length > 0 && (
        <ul className="tile list">
          {data.users.map((u) => (
            <li key={u.id} className="account">
              <p className="between"><strong>{u.email ?? t('Sans adresse', 'No address')}</strong><span className="soft">{u.is_admin ? t('Toi', 'You') : u.suspended ? <span className="state missed">{t('Suspendu', 'Suspended')}</span> : percent(u.readiness)}</span></p>
              <p className="soft">{lastSeen(u.last_day)}, {t('inscrit le', 'joined')} {date.format(new Date(u.created_at))}</p>
              {!u.is_admin && (
                <p className="actions">
                  <button className="mini" onClick={() => act(api(`admin/users/${u.id}`, 'PUT', { suspended: !u.suspended }))}>{u.suspended ? t('Rétablir', 'Restore') : t('Suspendre', 'Suspend')}</button>
                  <button className="mini bad" onClick={() => setDoomed(u)}>{t('Supprimer', 'Delete')}</button>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {data && (page > 0 || data.users.length === PAGE) && (
        <p className="between">
          <button className="mini" disabled={!page} onClick={() => setPage(page - 1)}>{t('Précédents', 'Previous')}</button>
          <button className="mini" disabled={data.users.length < PAGE} onClick={() => setPage(page + 1)}>{t('Suivants', 'Next')}</button>
        </p>
      )}
      <p className="hint">{t("Le pourcentage est la préparation à l'examen. Une suspension coupe l'accès et garde la progression.", 'The percentage is exam readiness. Suspending cuts access and keeps progress.')}</p>
      {doomed && (
        <Confirm title={t('Supprimer ce compte ?', 'Delete this account?')} action={t('Supprimer le compte', 'Delete the account')} close={() => setDoomed(null)}
          run={() => { act(api(`admin/users/${doomed.id}`, 'DELETE')); setDoomed(null) }}>
          {t(`Le compte ${doomed.email} et toute sa progression seront effacés. C'est définitif.`, `The account ${doomed.email} and all its progress will be erased. This cannot be undone.`)}
        </Confirm>
      )}
    </section>
  )
}

export function Confirm({ title, action, children, run, close }: { title: string; action: string; children: React.ReactNode; run: () => void; close: () => void }) {
  const keep = useRef<HTMLButtonElement>(null)
  // Le navigateur choisirait le premier bouton : celui qui supprime.
  useEffect(() => keep.current?.focus(), [])
  return (
    <Sheet label={title} onClose={close}>
      <h2>{title}</h2>
      <p>{children}</p>
      <button className="primary danger" onClick={run}>{action}</button>
      <button ref={keep} className="secondary" onClick={close}>{t('Annuler', 'Cancel')}</button>
    </Sheet>
  )
}

