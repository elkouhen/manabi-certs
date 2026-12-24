import { DOMAINS, type Dashboard } from './api'
import { useLoad } from './hooks'
import { Retry } from './Retry'
import { weather, WeatherIcon } from './Sky'
import { TrainingHead } from './Topics'

export function Domains({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  if (error) return <Retry message={error} retry={reload} />
  return (
    <main className="page" aria-busy={!data}>
      <TrainingHead by="domains" />
      <p className="lead">Choisis un domaine : dix questions, tes erreurs en priorité.</p>
      <div className="stack">
        {data?.domains.map((d) => (
          <button key={d.domain} className="tile domain" onClick={() => go(`session/${d.domain}/domaines`)}>
            <span className="domain-head">
              <WeatherIcon mastery={d.mastery} />
              <span><strong>{DOMAINS[d.domain]!.name}</strong>{weather(d.mastery)}</span>
              <b className="figure-small">{d.mastery} %</b>
            </span>
            <span className="meter" aria-hidden="true"><i style={{ width: `${d.mastery}%` }} /></span>
            <span className="between soft"><span>{d.seen} sur {d.total} vues</span><span>{d.weight} % de l'examen</span></span>
          </button>
        ))}
      </div>
    </main>
  )
}
