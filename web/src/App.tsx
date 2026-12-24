import type { Session as AuthSession } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { flushAnswers, supabase } from './api'
import { Auth } from './Auth'
import { Domains } from './Domains'
import { ExamHome, ExamView } from './Exam'
import { Home } from './Home'
import { useRoute } from './hooks'
import { Icon } from './Icon'
import { Profile } from './Profile'
import { Session, type Scope } from './Session'
import { TopicPage, Topics } from './Topics'

const TABS = [
  { to: '', label: "Aujourd'hui", icon: 'home' },
  { to: 'sujets', label: "S'entraîner", icon: 'grid' },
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

  const [page, arg, id, from] = route.split('/')
  if (page === 'session') {
    const scope: Scope = arg === 'sujet' && id ? { query: `?topic=${encodeURIComponent(id)}`, back: `sujets/${id}` }
      : arg === 'question' && id ? { query: `?question=${encodeURIComponent(id)}`, back: from ? `sujets/${from}` : 'sujets', single: true }
      : arg ? { query: `?domain=${Number(arg)}`, back: '' }
      : { query: '', back: '' }
    return <Session key={route} scope={scope} go={go} />
  }
  if (page === 'examen' && arg) return <ExamView key={arg} id={arg} go={go} />

  return (
    <>
      {page === 'sujets' ? (arg ? <TopicPage key={arg} id={arg} faq={id === 'faq'} go={go} /> : <Topics />)
        : page === 'domaines' ? <Domains go={go} />
        : page === 'examen' ? <ExamHome go={go} />
        : page === 'profil' ? <Profile email={auth.user.email ?? ''} />
        : <Home go={go} />}
      <nav className="tabs" aria-label="Navigation principale">
        {TABS.map((tab) => (
          <a key={tab.to} href={`#/${tab.to}`} aria-label={tab.label} aria-current={(page === 'domaines' ? 'sujets' : page ?? '') === tab.to ? 'page' : undefined}>
            <Icon name={tab.icon} />
          </a>
        ))}
      </nav>
    </>
  )
}
