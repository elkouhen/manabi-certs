import { useEffect, useState } from 'react'
import { api, authError, supabase, type Question } from './api'
import { sheet } from './certs'
import { Icon } from './Icon'
import { LangPicker } from './LangPicker'
import { QuestionCard } from './QuestionCard'
import { Maru } from './Ring'
import { useWash } from './theme'
import { t } from './lang'

const FAILED = t('Connexion impossible. Vérifie ton réseau, puis réessaie.', 'Could not sign in. Check your network, then try again.')

function explain(reason: string | null): string | null {
  if (!reason) return null
  if (reason.includes('signup_not_allowed')) return t('Les inscriptions sont fermées pour le moment.', 'Sign-ups are closed for now.')
  if (reason.includes('access_denied')) return t('Connexion annulée.', 'Sign-in cancelled.')
  return FAILED
}

export function Auth() {
  useWash()
  const [error, setError] = useState(() => explain(authError))
  const [busy, setBusy] = useState(false)

  // Retour arrière depuis Google : la page peut revenir du cache, bouton encore inactif.
  useEffect(() => {
    const wake = () => setBusy(false)
    addEventListener('pageshow', wake)
    return () => removeEventListener('pageshow', wake)
  }, [])

  async function signIn() {
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin, queryParams: { prompt: 'select_account' } },
    })
    if (error) {
      setBusy(false)
      setError(FAILED)
    }
  }

  const google = <GoogleButton busy={busy} signIn={() => void signIn()} />
  return (
    <main className="auth wash">
      <div className="auth-col">
        <header>
          <Maru value={88} from={0}><span lang="ja" aria-hidden="true">学び</span></Maru>
          <h1>Manabi</h1>
          <p><strong>{t('Comprendre le cloud, réussir sa certification.', 'Understand the cloud, pass your certification.')}</strong></p>
          <p>{t("Prépare la certification d'architecte professionnel AWS ou Google Cloud, dix questions par jour.", 'Prepare for the AWS or Google Cloud professional architect certification, ten questions a day.')}</p>
        </header>
        <section className="tile">
          <h2>{t('Se connecter', 'Sign in')}</h2>
          {error && <p className="error" role="alert">{error}</p>}
          {google}
          <p className="hint">{t("Gratuit. L'app garde ton adresse et ta progression, que tu peux supprimer dans ton profil.", 'Free. The app keeps your address and your progress, which you can delete in your profile.')}</p>
        </section>
      </div>
      <Preview google={google} />
      <footer>
        <a className="link about" href="#/apropos">{t("À propos de l'application", 'About the app')}</a>
        <a className="link about" href="https://github.com/elkouhen/manabi-certs" target="_blank" rel="noreferrer">{t('Code source sur GitHub', 'Source code on GitHub')}</a>
        <LangPicker />
      </footer>
    </main>
  )
}

function GoogleButton({ busy, signIn }: { busy: boolean; signIn: () => void }) {
  return (
    <button className="google" disabled={busy} onClick={signIn}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      {t('Continuer avec Google', 'Continue with Google')}
    </button>
  )
}

type Sample = { question: Question; questions: number; topics: number }

/** Ce que contient l'application, et une vraie question à essayer avant de se connecter. */
function Preview({ google }: { google: React.ReactNode }) {
  const [data, setData] = useState<Sample | null>(null)
  // Sans réponse du serveur, la connexion reste possible : l'essai n'apparaît pas.
  useEffect(() => { api<Sample>('sample').then(setData, () => {}) }, [])
  return (
    <div className="auth-col">
      {data && <Try question={data.question} google={google} />}
      <section className="tile">
        <h2>{t("Ce qui t'attend", 'What you get')}</h2>
        <ul className="list inside">
          <li><Icon name="grid" /><strong>{data ? t(`${data.questions} questions`, `${data.questions} questions`) : t('Des questions', 'Questions')} {t("au format de l'examen", 'in the exam format')}</strong><span>{t('Chaque réponse est expliquée, la bonne comme les mauvaises.', 'Every answer is explained, right or wrong.')}</span></li>
          <li><Icon name="book" /><strong>{data ? t(`${data.topics} FAQ`, `${data.topics} FAQs`) : t('Des FAQ', 'FAQs')} {t('claires', 'in plain words')}</strong><span>{t('À quoi sert un service, quand le choisir, ses limites.', 'What a service is for, when to choose it, its limits.')}</span></li>
          <li><Icon name="clock" /><strong>{t('Des examens blancs', 'Practice exams')}</strong><span>{t('Chronométrés, en format complet ou court.', 'Timed, in full or short format.')}</span></li>
        </ul>
      </section>
    </div>
  )
}

function Try({ question, google }: { question: Question; google: React.ReactNode }) {
  const [selected, setSelected] = useState<string[]>([])
  const [revealed, setRevealed] = useState(false)
  const ok = question.options.some((o) => o.ok && selected.includes(o.id))
  return (
    <section className="tile try">
      <h2>{t('Essaie une question', 'Try a question')}</h2>
      <p className="soft">{t(`${sheet().name}. Dans l'application, les questions sont en anglais, comme à l'examen.`, `${sheet().name}, as on exam day.`)}</p>
      <QuestionCard question={question} selected={selected} onSelect={setSelected} revealed={revealed} guest />
      {!revealed ? <button className="primary" disabled={!selected.length} onClick={() => setRevealed(true)}>{t('Valider', 'Check')}</button> : <>
        <p role="status" className={ok ? 'good' : 'bad'}><strong>{ok ? t('Exact. Il y en a dix comme ça chaque jour.', 'Correct. There are ten like this every day.') : t("Raté, et c'est normal : c'est un examen difficile. L'explication est juste au-dessus.", 'Not this time, and that is normal: it is a hard exam. The explanation is just above.')}</strong></p>
        {google}
      </>}
    </section>
  )
}
