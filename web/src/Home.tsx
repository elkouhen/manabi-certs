import { DOMAINS, type Dashboard } from './api'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'

export function Home({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page home" aria-busy="true"><h1>Un instant…</h1><div className="tile lilac session" /></main>

  const left = data.exam_date ? daysUntil(data.exam_date) : null
  const done = data.today.answers
  const unseen = data.domains.reduce((n, d) => n + d.total - d.seen, 0)
  const fresh = Math.min(10 - Math.min(data.due, 7), unseen)
  const reviews = 10 - fresh
  const mix = [reviews && plural(reviews, 'révision'), fresh && (reviews ? plural(fresh, 'nouvelle') : '10 nouvelles questions')].filter(Boolean).join(', ')
  // Sept derniers jours, aujourd'hui à droite. La série s'arrête hier si rien n'est encore fait.
  const last = done ? 6 : 5
  return (
    <main className="page home">
      <h1>{done >= 10 ? 'Session faite, bravo.' : done ? 'On continue ?' : 'Prêt pour dix questions ?'}</h1>
      <button className="tile lilac session" onClick={() => go('session')}>
        <span className="tile-title">{done >= 10 ? <>Encore<br />dix questions</> : <>Session<br />du jour</>}</span>
        <span className="session-foot">
          <span>{mix}<br />15 minutes environ</span>
          <span className="round"><Icon name="arrow" /></span>
        </span>
      </button>
      <div className="pair">
        <div className="tile lime">
          <p><b className="figure">{data.streak}</b> {data.streak > 1 ? 'jours' : 'jour'}<br />d'affilée</p>
          <span className="week" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => <i key={i} className={i <= last && i > last - data.streak ? 'on' : ''} />)}
          </span>
        </div>
        <button className="tile coral" onClick={() => go('examen')}>
          <span className="tile-title small">Examen<br />blanc</span>
          <span>{left === null || left < 0 ? '75 questions, 3 heures' : left === 0 ? "Le vrai, c'est aujourd'hui" : `Le vrai, dans ${plural(left, 'jour')}`}</span>
        </button>
      </div>
      <section className="tile plain">
        <div className="between"><h2>Ta préparation</h2><b className="figure-small">{data.readiness} %</b></div>
        <div className="bars">
          {data.domains.map((d) => (
            <button key={d.domain} onClick={() => go(`session/${d.domain}`)}
              aria-label={`S'entraîner : ${DOMAINS[d.domain]!.name}, ${d.mastery} % maîtrisé`}>
              <span className="bar"><i className={`d${d.domain}`} style={{ height: `${Math.max(d.mastery, 4)}%` }} /></span>
              {DOMAINS[d.domain]!.tiny}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
