import { useState } from 'react'
import { Confirm } from './Admin'
import { api, flushAnswers, localDay, saveSession, supabase, type Dashboard } from './api'
import { useLoad } from './hooks'
import { Icon } from './Icon'
import { t } from './lang'
import { LangPicker } from './LangPicker'
import { Retry } from './Retry'

export function Profile({ email, admin }: { email: string; admin: boolean }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [leaving, setLeaving] = useState(false)
  if (error) return <Retry message={error} retry={reload} />

  function save(exam_date: string | null) {
    setStatus(null)
    api('profile', 'PUT', { exam_date }).then(
      () => { setStatus({ ok: true, text: exam_date ? t("Date enregistrée. Tes révisions tomberont avant l'examen.", 'Date saved. Your reviews will fall before the exam.') : t('Date retirée.', 'Date removed.') }); reload() },
      (e: Error) => setStatus({ ok: false, text: e.message }),
    )
  }
  return (
    <main className="page" aria-busy={!data}>
      <h1>{t('Profil', 'Profile')}</h1>
      <p className="lead">{email}</p>
      {admin && <a className="row topic" href="#/admin"><span><strong>{t('Administration', 'Administration')}</strong><span className="soft">{t('Utilisateurs et signalements', 'Users and reports')}</span></span><Icon name="arrow" /></a>}
      {data && (
        <form key={data.exam_date ?? ''} onSubmit={(e) => { e.preventDefault(); save(String(new FormData(e.currentTarget).get('date'))) }}>
          <label className="field">{t('Date de ton examen', 'Date of your exam')}
            <input type="date" name="date" min={localDay()} defaultValue={data.exam_date ?? ''} required />
          </label>
          <button className="primary">{t('Enregistrer la date', 'Save the date')}</button>
          {data.exam_date && <button type="button" className="link" onClick={() => save(null)}>{t('Retirer la date', 'Remove the date')}</button>}
        </form>
      )}
      {status && <p className={status.ok ? 'good' : 'error'} role="status">{status.text}</p>}
      <section>
        <h2>{t('Langue', 'Language')}</h2>
        <LangPicker />
        <p className="hint">{t("Les questions restent en anglais, comme à l'examen.", 'The questions are the same in both languages.')}</p>
      </section>
      <section className="tile">
        <h2>{t("Installer l'app", 'Install the app')}</h2>
        <p>{t("Sur iPhone : bouton Partager, puis « Sur l'écran d'accueil ». Sur Android : menu du navigateur, puis « Installer l'application ».", 'On iPhone: the Share button, then “Add to Home Screen”. On Android: the browser menu, then “Install app”.')}</p>
      </section>
      <section className="tile">
        <h2>{t('À propos des questions', 'About the questions')}</h2>
        <p>{t('Elles sont originales et suivent le guide officiel SAP-C03, sans lien avec AWS. Tu repères une erreur ? Signale-la sous la correction.', 'They are original and follow the official SAP-C03 guide, with no link to AWS. Spotted a mistake? Report it below the explanation.')}</p>
      </section>
      <section className="tile">
        <h2>{t('Tes données', 'Your data')}</h2>
        <p>{t("L'app garde ton adresse Google, ta date d'examen, tes réponses, tes cartes et tes signalements. L'administrateur voit ton adresse, ta dernière activité, ton pourcentage de préparation et tes signalements, pas le détail de tes réponses dans la console.", 'The app keeps your Google address, your exam date, your answers, your cards and your reports. The administrator sees your address, your last activity, your readiness percentage and your reports, not the detail of your answers in the console.')}</p>
        {!admin && <button className="link" onClick={() => setLeaving(true)}>{t('Supprimer mon compte', 'Delete my account')}</button>}
      </section>
      {leaving && (
        <Confirm title={t('Supprimer ton compte ?', 'Delete your account?')} action={t('Supprimer mon compte', 'Delete my account')} close={() => setLeaving(false)}
          run={() => {
            setLeaving(false)
            api('me', 'DELETE').then(() => { saveSession(null); return supabase.auth.signOut({ scope: 'local' }) }, (e: Error) => setStatus({ ok: false, text: e.message }))
          }}>
          {t("Ton compte et toute ta progression seront effacés. C'est définitif.", 'Your account and all your progress will be erased. This cannot be undone.')}
        </Confirm>
      )}
      <button className="secondary" onClick={() => void flushAnswers().finally(() => saveSession(null)).finally(() => supabase.auth.signOut({ scope: 'local' }))}>{t('Se déconnecter', 'Sign out')}</button>
    </main>
  )
}
