import { useState } from 'react'
import { Confirm } from './Admin'
import { api, flushAnswers, localDay, saveSession, supabase, type Dashboard } from './api'
import { useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'

export function Profile({ email, admin }: { email: string; admin: boolean }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [leaving, setLeaving] = useState(false)
  if (error) return <Retry message={error} retry={reload} />

  function save(exam_date: string | null) {
    setStatus(null)
    api('profile', 'PUT', { exam_date }).then(
      () => { setStatus({ ok: true, text: exam_date ? "Date enregistrée. Tes révisions tomberont avant l'examen." : 'Date retirée.' }); reload() },
      (e: Error) => setStatus({ ok: false, text: e.message }),
    )
  }
  return (
    <main className="page" aria-busy={!data}>
      <h1>Profil</h1>
      <p className="lead">{email}</p>
      {admin && <a className="row topic" href="#/admin"><span><strong>Administration</strong><span className="soft">Utilisateurs et signalements</span></span><Icon name="arrow" /></a>}
      {data && (
        <form key={data.exam_date ?? ''} onSubmit={(e) => { e.preventDefault(); save(String(new FormData(e.currentTarget).get('date'))) }}>
          <label className="field">Date de ton examen
            <input type="date" name="date" min={localDay()} defaultValue={data.exam_date ?? ''} required />
          </label>
          <button className="primary">Enregistrer la date</button>
          {data.exam_date && <button type="button" className="link" onClick={() => save(null)}>Retirer la date</button>}
        </form>
      )}
      {status && <p className={status.ok ? 'good' : 'error'} role="status">{status.text}</p>}
      <section className="tile">
        <h2>Installer l'app</h2>
        <p>Sur iPhone : bouton Partager, puis « Sur l'écran d'accueil ». Sur Android : menu du navigateur, puis « Installer l'application ».</p>
      </section>
      <section className="tile">
        <h2>À propos des questions</h2>
        <p>Elles sont originales et suivent le guide officiel SAP-C03, sans lien avec AWS. Tu repères une erreur ? Signale-la sous la correction.</p>
      </section>
      <section className="tile">
        <h2>Tes données</h2>
        <p>L'app garde ton adresse Google, ta date d'examen, tes réponses, tes cartes et tes signalements. L'administrateur voit ton adresse, ta dernière activité, ton pourcentage de préparation et tes signalements, pas le détail de tes réponses dans la console.</p>
        {!admin && <button className="link" onClick={() => setLeaving(true)}>Supprimer mon compte</button>}
      </section>
      {leaving && (
        <Confirm title="Supprimer ton compte ?" action="Supprimer mon compte" close={() => setLeaving(false)}
          run={() => {
            setLeaving(false)
            api('me', 'DELETE').then(() => { saveSession(null); return supabase.auth.signOut({ scope: 'local' }) }, (e: Error) => setStatus({ ok: false, text: e.message }))
          }}>
          Ton compte et toute ta progression seront effacés. C'est définitif.
        </Confirm>
      )}
      <button className="secondary" onClick={() => void flushAnswers().finally(() => saveSession(null)).finally(() => supabase.auth.signOut({ scope: 'local' }))}>Se déconnecter</button>
    </main>
  )
}
