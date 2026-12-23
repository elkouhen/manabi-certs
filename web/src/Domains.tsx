import { DOMAINS, type Dashboard } from './api'
import { useLoad } from './hooks'
import { Retry } from './Retry'

export function Domains({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  if (error) return <Retry message={error} retry={reload} />
  return (
    <main className="page" aria-busy={!data}>
      <h1>Domaines</h1>
      <p className="lead">Choisis un sujet : dix questions, tes erreurs en priorité.</p>
      <div className="stack">
        {data?.domains.map((d) => (
          <button key={d.domain} className={`tile domain d${d.domain}`} onClick={() => go(`session/${d.domain}`)}>
            <span className="between"><strong>{DOMAINS[d.domain]!.name}</strong><b className="figure-small">{d.mastery} %</b></span>
            <span className="meter" aria-hidden="true"><i style={{ width: `${d.mastery}%` }} /></span>
            <span className="between"><span>{d.seen} vues sur {d.total}</span><span>{d.weight} % de l'examen</span></span>
          </button>
        ))}
      </div>
    </main>
  )
}
