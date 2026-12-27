import { useEffect, useState } from 'react'
import { authError, supabase } from './api'
import { LangPicker } from './LangPicker'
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

  return (
    <main className="auth wash">
      <header>
        <Maru value={88} from={0} />
        <h1>Manabi</h1>
        <p><strong>{t('Comprendre le cloud, réussir sa certification.', 'Understand the cloud, pass your certification.')}</strong></p>
        <p>{t("Prépare la certification d'architecte professionnel AWS ou Google Cloud, dix questions par jour.", 'Prepare for the AWS or Google Cloud professional architect certification, ten questions a day.')}</p>
      </header>
      <section className="tile">
        <h2>{t('Se connecter', 'Sign in')}</h2>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="google" disabled={busy} onClick={() => void signIn()}>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          {t('Continuer avec Google', 'Continue with Google')}
        </button>
        <p className="hint">{t("Gratuit. L'app garde ton adresse et ta progression, que tu peux supprimer dans ton profil.", 'Free. The app keeps your address and your progress, which you can delete in your profile.')}</p>
        <a className="link about" href="#/apropos">{t("À propos de l'application", 'About the app')}</a>
        <LangPicker />
      </section>
    </main>
  )
}
