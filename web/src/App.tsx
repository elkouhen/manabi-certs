import type { Session as AuthSession } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { flushAnswers, supabase } from './api'
import { Auth } from './Auth'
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

const TABS = [
  { to: '', label: 'Accueil', icon: 'home' },
  { to: 'sujets', label: 'Questions', icon: 'grid' },
  { to: 'faq', label: 'FAQ', icon: 'book' },
  { to: 'examen', label: 'Examen', icon: 'clock' },
  { to: 'profil', label: 'Profil', icon: 'user' },
] as const

export function App() {
  const [auth, setAuth] = useState<AuthSession | null | undefined>(undefined)
  const [route, go] = useRoute()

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

  if (auth === undefined) return null
  if (!auth) return <Auth />

  const [page, arg, id, ...rest] = route.split('/')
  if (page === 'session') {
    return <Session key={route} scope={scopeOf(arg, id, rest)} user={auth.user.id} go={go} />
  }
  if (page === 'examen' && arg) return <ExamView key={arg} id={arg} go={go} />

  return (
    <>
      {page === 'sujets' ? (arg ? <TopicPage key={arg} id={arg} faq={id === 'faq'} go={go} /> : <Topics />)
        : page === 'faq' ? (arg === 'architectures' ? <Architectures /> : arg ? <FaqTopic key={arg} id={arg} /> : <Faq />)
        : page === 'parcours' ? (arg ? <PathStep key={arg} id={arg} /> : <Path />)
        : page === 'domaines' ? <Domains go={go} />
        : page === 'examen' ? <ExamHome go={go} />
        : page === 'profil' ? <Profile email={auth.user.email ?? ''} />
        : <Home user={auth.user.id} go={go} />}
      <nav className="tabs" aria-label="Navigation principale">
        {TABS.map((tab) => (
          <a key={tab.to} href={`#/${tab.to}`} aria-current={(page === 'domaines' ? 'sujets' : page === 'parcours' ? '' : page ?? '') === tab.to ? 'page' : undefined}>
            <Icon name={tab.icon} />{tab.label}
          </a>
        ))}
      </nav>
    </>
  )
}
