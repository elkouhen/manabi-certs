import type { Session as AuthSession } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { flushAnswers, supabase } from './api'
import { Auth } from './Auth'
import { Domains } from './Domains'
import { ExamHome, ExamView } from './Exam'
import { Home } from './Home'
import { useRoute } from './hooks'
import { Profile } from './Profile'
import { Session } from './Session'

const TABS = [
  { to: '', label: "Aujourd'hui", icon: 'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19' },
  { to: 'domaines', label: 'Domaines', icon: 'M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6-.8A4.4 4.4 0 0 1 17 18Z' },
  { to: 'examen', label: 'Examen', icon: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4l2.5 2M9.5 2h5' },
  { to: 'profil', label: 'Profil', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5a7.5 7.5 0 0 1 15 0' },
]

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

  const [page, arg] = route.split('/')
  if (page === 'session') return <Session key={route} domain={arg ? Number(arg) : null} go={go} />
  if (page === 'examen' && arg) return <ExamView key={arg} id={arg} go={go} />

  return (
    <>
      {page === 'domaines' ? <Domains go={go} />
        : page === 'examen' ? <ExamHome go={go} />
        : page === 'profil' ? <Profile email={auth.user.email ?? ''} />
        : <Home go={go} />}
      <nav className="tabs" aria-label="Navigation principale">
        {TABS.map((tab) => (
          <a key={tab.to} href={`#/${tab.to}`} aria-current={(page ?? '') === tab.to ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={tab.icon} /></svg>
            {tab.label}
          </a>
        ))}
      </nav>
    </>
  )
}
