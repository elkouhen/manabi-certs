import { useEffect, useState } from 'react'
import { api } from './api'
import { daysUntil, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'
import { WantedList } from './Wanted'

type Account = { id: string; email: string | null; created_at: string; last_day: string | null; suspended: boolean; is_admin: boolean; readiness: number }
type Report = { id: number; email: string; question_id: string; message: string; created_at: string; stem: string | null }

const PAGE = 50
const date = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

function lastSeen(day: string | null) {
  if (!day) return "N'a pas encore répondu"
  const ago = -daysUntil(day)
  return ago <= 0 ? "Actif aujourd'hui" : ago === 1 ? 'Actif hier' : `Actif il y a ${ago} jours`
}

/** Console d'administration. La base refuse ces données à tout autre compte. */
export function Admin() {
  return (
    <main className="page">
      <a className="back" href="#/profil">Profil</a>
      <h1>Administration</h1>
      <WantedList />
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
      <h2>Signalements</h2>
      {failed && <p className="error" role="alert">{failed}</p>}
      {!data.length ? <p className="lead">Aucun signalement en attente.</p> : (
        <ul className="tile list">
          {data.map((r) => (
            <li key={r.id} className="report">
              <p>{r.message}</p>
              <details><summary className="soft">Question {r.question_id}, par {r.email}</summary><p lang="en">{r.stem ?? 'Cette question a été retirée.'}</p></details>
              <button className="mini" onClick={() => api(`admin/reports/${r.id}`, 'DELETE').then(reload, (e: Error) => setFailed(e.message))}>Marquer comme traité</button>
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
      <h2 className="between"><span>Utilisateurs</span>{data && data.total > 0 && <span>{data.total}</span>}</h2>
      <label className="search">
        <Icon name="search" />
        <input type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Chercher une adresse" aria-label="Chercher une adresse" />
      </label>
      {failed && <p className="error" role="alert">{failed}</p>}
      {data && !data.users.length && <p className="lead" role="status">{page ? 'Fin de la liste.' : 'Aucun compte avec cette adresse.'}</p>}
      {data && data.users.length > 0 && (
        <ul className="tile list">
          {data.users.map((u) => (
            <li key={u.id} className="account">
              <p className="between"><strong>{u.email ?? 'Sans adresse'}</strong><span className="soft">{u.is_admin ? 'Toi' : u.suspended ? <span className="state missed">Suspendu</span> : `${u.readiness} %`}</span></p>
              <p className="soft">{lastSeen(u.last_day)}, inscrit le {date.format(new Date(u.created_at))}</p>
              {!u.is_admin && (
                <p className="actions">
                  <button className="mini" onClick={() => act(api(`admin/users/${u.id}`, 'PUT', { suspended: !u.suspended }))}>{u.suspended ? 'Rétablir' : 'Suspendre'}</button>
                  <button className="mini bad" onClick={() => setDoomed(u)}>Supprimer</button>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {data && (page > 0 || data.users.length === PAGE) && (
        <p className="between">
          <button className="mini" disabled={!page} onClick={() => setPage(page - 1)}>Précédents</button>
          <button className="mini" disabled={data.users.length < PAGE} onClick={() => setPage(page + 1)}>Suivants</button>
        </p>
      )}
      <p className="hint">Le pourcentage est la préparation à l'examen. Une suspension coupe l'accès et garde la progression.</p>
      {doomed && (
        <Confirm title="Supprimer ce compte ?" action="Supprimer le compte" close={() => setDoomed(null)}
          run={() => { act(api(`admin/users/${doomed.id}`, 'DELETE')); setDoomed(null) }}>
          Le compte {doomed.email} et toute sa progression seront effacés. C'est définitif.
        </Confirm>
      )}
    </section>
  )
}

export function Confirm({ title, action, children, run, close }: { title: string; action: string; children: React.ReactNode; run: () => void; close: () => void }) {
  return (
    <dialog className="sheet" ref={(el) => {
      if (!el || el.open) return
      el.showModal()
      // Le navigateur choisirait le premier bouton : celui qui supprime.
      el.querySelector<HTMLElement>('.secondary')?.focus()
    }} onClose={close} aria-label={title}>
      <h2>{title}</h2>
      <p>{children}</p>
      <button className="primary danger" onClick={run}>{action}</button>
      <button className="secondary" onClick={close}>Annuler</button>
    </dialog>
  )
}

