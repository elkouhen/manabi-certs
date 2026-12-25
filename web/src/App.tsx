import type { Session as AuthSession } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { About } from './About'
import { Admin } from './Admin'
import { api, flushAnswers, supabase, type Access } from './api'
import { Auth } from './Auth'
import { Cards } from './Cards'
import { Domains } from './Domains'
import { ExamHome, ExamView } from './Exam'
import { Architectures, Faq, FaqTopic } from './Faq'
import { Home } from './Home'
import { useRoute } from './hooks'
import { Icon } from './Icon'
import { Path, PathStep } from './Path'
import { Profile } from './Profile'
import { Session, scopeOf } from './Session'
import { TopicPage, Topics } from './Topics'
import { WantedProvider } from './Wanted'
import { t } from './lang'

const TABS = [
  { to: '', label: t('Accueil', 'Home'), icon: 'home' },
  { to: 'sujets', label: 'Questions', icon: 'grid' },
  { to: 'faq', label: 'FAQ', icon: 'book' },
  { to: 'examen', label: t('Examen', 'Exam'), icon: 'clock' },
  { to: 'profil', label: t('Profil', 'Profile'), icon: 'user' },
] as const

export function App() {
  const [route] = useRoute()
  const [auth, setAuth] = useState<AuthSession | null | undefined>(undefined)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, session) => setAuth(session))
    return () => data.subscription.unsubscribe()
  }, [])
  const user = auth?.user.id
  useEffect(() => {
    if (!user) return
    void flushAnswers()
    const online = () => void flushAnswers()
    addEventListener('online', online)
    return () => removeEventListener('online', online)
  }, [user])

  // Droits du compte. En cas d'échec, on continue : la base refuse de toute façon ce qui doit l'être.
  const [access, setAccess] = useState<Access | null>(null)
  useEffect(() => {
    setAccess(null)
    if (user) api<Access>('me').then(setAccess, () => {})
  }, [user])

  if (auth === undefined) return null
  if (!auth) return route === 'apropos' ? <About signedIn={false} /> : <Auth />
  if (access?.suspended) return <Suspended />
  return <WantedProvider admin={access?.admin ?? false}><Pages auth={auth} access={access} /></WantedProvider>
}

function Pages({ auth, access }: { auth: AuthSession; access: Access | null }) {
  const [route, go] = useRoute()

  const [page, arg, id, ...rest] = route.split('/')
  if (page === 'session') {
    return <Session key={route} scope={scopeOf(arg, id, rest)} user={auth.user.id} go={go} />
  }
  if (page === 'cartes') return <Cards key={route} topic={arg === 'jour' ? undefined : arg} go={go} />
  if (page === 'examen' && arg) return <ExamView key={arg} id={arg} go={go} />

  return (
    <>
      {page === 'sujets' ? (arg ? <TopicPage key={arg} id={arg} faq={id === 'faq'} go={go} /> : <Topics />)
        : page === 'faq' ? (arg === 'architectures' ? <Architectures /> : arg ? <FaqTopic key={arg} id={arg} /> : <Faq />)
        : page === 'parcours' ? (arg ? <PathStep key={arg} id={arg} go={go} /> : <Path />)
        : page === 'domaines' ? <Domains go={go} />
        : page === 'examen' ? <ExamHome go={go} />
        : page === 'apropos' ? <About signedIn />
        : page === 'admin' && access?.admin ? <Admin />
        : page === 'profil' || page === 'admin' ? <Profile email={auth.user.email ?? ''} admin={access?.admin ?? false} />
        : <Home user={auth.user.id} go={go} />}
      <nav className="tabs" aria-label={t('Navigation principale', 'Main navigation')}>
        <span className="brand" aria-hidden="true">Éclaircie</span>
        {TABS.map((tab) => (
          <a key={tab.to} href={`#/${tab.to}`} aria-current={(page === 'domaines' ? 'sujets' : page === 'parcours' ? '' : page === 'admin' || page === 'apropos' ? 'profil' : page ?? '') === tab.to ? 'page' : undefined}>
            <Icon name={tab.icon} />{tab.label}
          </a>
        ))}
      </nav>
    </>
  )
}

function Suspended() {
  return (
    <main className="page">
      <h1>{t('Accès suspendu', 'Access suspended')}</h1>
      <p className="lead">{t("Ton compte a été suspendu par l'administrateur. Ta progression est conservée.", 'The administrator has suspended your account. Your progress is kept.')}</p>
      <button className="secondary" onClick={() => void supabase.auth.signOut({ scope: 'local' })}>{t('Se déconnecter', 'Sign out')}</button>
    </main>
  )
}
