import type { Session as AuthSession } from '@supabase/supabase-js'
import { Fragment, useEffect, useState, type CSSProperties } from 'react'
import { About } from './About'
import { Admin } from './Admin'
import { api, flushAnswers, supabase, type Access } from './api'
import { Auth } from './Auth'
import { Cards } from './Cards'
import { CertProvider, useCert } from './cert'
import { certOf } from './certs'
import { Domains } from './Domains'
import { ExamHome, ExamView } from './Exam'
import { Architectures, Faq, FaqTopic } from './Faq'
import { Home } from './Home'
import { forget, useRoute } from './hooks'
import { Icon } from './Icon'
import { Path, PathStep } from './Path'
import { ExamProgramme, isPcaTab, Pca, type PcaTab } from './Programme'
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
    let owner: string | undefined
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
      if (session?.user.id !== owner) forget()
      owner = session?.user.id
      setAuth(session)
    })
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
  return <WantedProvider admin={access?.admin ?? false}><CertProvider key={user} access={access}><Pages auth={auth} access={access} /></CertProvider></WantedProvider>
}

function Pages({ auth, access }: { auth: AuthSession; access: Access | null }) {
  const [route, go] = useRoute()

  const [page, arg, id, ...rest] = route.split('/')
  // Une adresse qui nomme un service ou une question ramène à sa certification.
  const { cert, choose, open, ready } = useCert()
  const wanted = open ? certOf(route) : null
  const other = wanted && wanted !== cert ? wanted : null
  useEffect(() => { if (other) choose(other) })
  // Google Cloud sans contenu : chaque onglet dit ce qui arrive.
  const soon = cert === 'pca' && !ready
  const pca = soon && !arg && isPcaTab(page ?? '') ? (page ?? '') as PcaTab : soon && ['session', 'cartes', 'domaines', 'parcours'].includes(page ?? '') ? '' : null
  const tab = page === 'domaines' ? 'sujets' : page === 'programme' ? 'examen' : page === 'parcours' ? '' : page === 'admin' || page === 'apropos' ? 'profil' : page ?? ''
  if (other) return null
  if (page === 'session' && pca === null) {
    return <Session key={route} scope={scopeOf(arg, id, rest)} user={auth.user.id} go={go} />
  }
  if (page === 'cartes' && pca === null) return <Cards key={route} topic={arg === 'jour' ? undefined : arg} go={go} />
  if (page === 'examen' && arg) return <ExamView key={arg} id={arg} go={go} />

  return (
    <Fragment key={cert}>
      {pca !== null ? <Pca key={pca} tab={pca} />
        : page === 'sujets' ? (arg ? <TopicPage key={arg} id={arg} faq={id === 'faq'} go={go} /> : <Topics />)
        : page === 'faq' ? (arg === 'architectures' ? <Architectures /> : arg ? <FaqTopic key={arg} id={arg} /> : <Faq />)
        : page === 'parcours' ? (arg ? <PathStep key={arg} id={arg} go={go} /> : <Path />)
        : page === 'domaines' ? <Domains go={go} />
        : page === 'programme' ? <ExamProgramme cert={cert} />
        : page === 'examen' ? <ExamHome go={go} />
        : page === 'apropos' ? <About signedIn />
        : page === 'admin' && access?.admin ? <Admin />
        : page === 'profil' || page === 'admin' ? <Profile email={auth.user.email ?? ''} admin={access?.admin ?? false} />
        : <Home user={auth.user.id} go={go} />}
      <nav className="tabs" style={{ '--at': Math.max(0, TABS.findIndex((x) => x.to === tab)) } as CSSProperties} aria-label={t('Navigation principale', 'Main navigation')}>
        <span className="brand" aria-hidden="true">Éclaircie</span>
        {TABS.map((item) => (
          <a key={item.to} href={`#/${item.to}`} aria-current={tab === item.to ? 'page' : undefined}>
            <Icon name={item.icon} />{item.label}
          </a>
        ))}
      </nav>
    </Fragment>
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
