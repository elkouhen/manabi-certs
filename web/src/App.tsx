import type { Session as AuthSession } from '@supabase/supabase-js'
import { Fragment, useEffect, useState, type CSSProperties } from 'react'
import { About } from './About'
import { Admin } from './Admin'
import { api, flushAnswers, supabase, type Access } from './api'
import { Auth } from './Auth'
import { Cards } from './Cards'
import { CertProvider, CertSwitch, useCert } from './cert'
import { certOf, CERTS } from './certs'
import { Domains } from './Domains'
import { ExamHome, ExamView } from './Exam'
import { Architectures, Faq, FaqTopic } from './Faq'
import { Home } from './Home'
import { forget } from './hooks'
import { Icon } from './Icon'
import { forgetPlaces, replace, tabOf, useRoute } from './nav'
import { Path, PathStep } from './Path'
import { ExamProgramme } from './Programme'
import { Profile } from './Profile'
import { Session, scopeOf } from './Session'
import { TopicPage, Topics } from './Topics'
import { WantedProvider } from './Wanted'
import { t } from './lang'

// L'ordre de l'apprentissage : apprendre, s'entraîner, se tester.
const TABS = [
  { to: '', label: t('Accueil', 'Home'), icon: 'home' },
  { to: 'faq', label: 'FAQ', icon: 'book' },
  { to: 'sujets', label: 'Questions', icon: 'grid' },
  { to: 'examen', label: t('Examen', 'Exam'), icon: 'clock' },
  { to: 'profil', label: t('Profil', 'Profile'), icon: 'user' },
] as const
/** Ce qui reste d'une certification qui n'a que des FAQ. */
const FAQ_TABS = TABS.filter((x) => x.to === 'faq' || x.to === 'profil')
const FAQ_PAGES = ['faq', 'profil', 'apropos', 'admin']

export function App() {
  const [route] = useRoute()
  const [auth, setAuth] = useState<AuthSession | null | undefined>(undefined)

  useEffect(() => {
    let owner: string | undefined
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
      if (session?.user.id !== owner) {
        forget()
        if (owner) forgetPlaces()
      }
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
  const { cert, choose } = useCert()
  const wanted = certOf(route)
  const other = wanted && wanted !== cert ? wanted : null
  useEffect(() => { if (other) choose(other) })
  // Ancienne adresse d'une FAQ, quand elle était rangée avec les questions.
  const moved = page === 'sujets' && id === 'faq'
  useEffect(() => { if (moved) replace(`faq/${arg}`) }, [moved, arg])
  // Sans questions, les autres pages mènent à la FAQ. Un examen ouvert par son adresse ramène à sa certification.
  const { faqOnly } = CERTS[cert]
  const closed = faqOnly && !other && !moved && !FAQ_PAGES.includes(page!) && !(page === 'examen' && arg)
  const instead = wanted && page !== 'session' ? `faq/${arg}` : 'faq'
  useEffect(() => { if (closed) replace(instead, 'fade', false, true) }, [closed, instead])
  const tab = tabOf(route)
  const tabs = faqOnly ? FAQ_TABS : TABS
  if (other || moved || closed) return null
  if (page === 'session') {
    return <Session key={route} scope={scopeOf(arg, id, rest)} user={auth.user.id} go={go} />
  }
  if (page === 'cartes') return <Cards key={route} topic={arg === 'jour' ? undefined : arg} go={go} />
  if (page === 'examen' && arg) return <ExamView key={arg} id={arg} go={go} />

  return (
    <Fragment key={cert}>
      {page === 'sujets' ? (arg ? <TopicPage key={arg} id={arg} go={go} /> : <Topics />)
        : page === 'faq' ? (arg === 'architectures' ? <Architectures /> : arg ? <FaqTopic key={arg} id={arg} /> : <Faq />)
        : page === 'parcours' ? (arg ? <PathStep key={arg} id={arg} go={go} /> : <Path />)
        : page === 'domaines' ? <Domains go={go} />
        : page === 'programme' ? <ExamProgramme cert={cert} />
        : page === 'examen' ? <ExamHome go={go} />
        : page === 'apropos' ? <About signedIn />
        : page === 'admin' && access?.admin ? <Admin />
        : page === 'profil' || page === 'admin' ? <Profile email={auth.user.email ?? ''} admin={access?.admin ?? false} />
        : <Home user={auth.user.id} go={go} />}
      <nav className="tabs" style={{ '--at': Math.max(0, tabs.findIndex((x) => x.to === tab)), '--tabs': tabs.length } as CSSProperties} aria-label={t('Navigation principale', 'Main navigation')}>
        <span className="brand" aria-hidden="true">Manabi</span>
        {tabs.map((item) => (
          <a key={item.to} data-nav="tab" href={`#/${item.to}`} aria-current={tab === item.to ? 'page' : undefined}>
            <Icon name={item.icon} />{item.label}
          </a>
        ))}
        <CertSwitch />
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
