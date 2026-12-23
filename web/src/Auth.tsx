import { useState } from 'react'
import { supabase } from './api'
import { Sky } from './Sky'

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Email ou mot de passe incorrect.',
  user_already_exists: 'Un compte existe déjà avec cet email. Connecte-toi.',
  weak_password: 'Choisis un mot de passe d’au moins 8 caractères.',
  email_address_invalid: 'Cette adresse email n’est pas valide.',
  signup_disabled: 'La création de compte est fermée.',
  signup_not_allowed: 'Les inscriptions sont réservées aux adresses autorisées.',
}
const preview = [50, 80, 30, 65, 40].map((mastery, i) => ({ domain: i + 1, weight: 20, total: 0, seen: 0, mastery }))

export function Auth() {
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(form: FormData) {
    setBusy(true)
    setError(null)
    const credentials = { email: String(form.get('email')).trim(), password: String(form.get('password')) }
    const { error } = creating
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials)
    setBusy(false)
    if (error) setError(MESSAGES[error.message] ?? MESSAGES[error.code ?? ''] ?? 'Connexion impossible. Vérifie ton réseau, puis réessaie.')
  }

  return (
    <main className="auth">
      <header className="hero">
        <Sky domains={preview} readiness={55} />
        <div className="hero-text">
          <h1>Éclaircie</h1>
          <p>La certification AWS Solutions Architect Professional, dix questions par jour.</p>
        </div>
      </header>
      <form className="page" onSubmit={(e) => { e.preventDefault(); void submit(new FormData(e.currentTarget)) }}>
        <h2>{creating ? 'Créer un compte' : 'Se connecter'}</h2>
        <label className="field">Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">Mot de passe
          <input name="password" type="password" minLength={8} required
            autoComplete={creating ? 'new-password' : 'current-password'} />
          {creating && <small>8 caractères au minimum</small>}
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{creating ? 'Créer un compte' : 'Se connecter'}</button>
        <button type="button" className="link" onClick={() => { setCreating(!creating); setError(null) }}>
          {creating ? "J'ai déjà un compte" : 'Créer un compte'}
        </button>
      </form>
    </main>
  )
}
