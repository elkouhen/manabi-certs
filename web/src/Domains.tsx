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
      <ul className="rows">
        {data?.domains.map((d) => (
          <li key={d.domain}>
            <button className="row" onClick={() => go(`session/${d.domain}`)}>
              <strong>{DOMAINS[d.domain]!.name}</strong>
              <span className="meter" aria-hidden="true"><i style={{ width: `${d.mastery}%` }} /></span>
              <span className="row-meta">
                <span>{d.mastery} % maîtrisé, {d.seen} vues sur {d.total}</span>
                <span>{d.weight} % de l'examen</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
