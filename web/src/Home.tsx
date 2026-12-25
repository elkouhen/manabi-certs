import { useState } from 'react'
import { api, DOMAINS, localDay, savedSession, type Dashboard, type Plan } from './api'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { nextMove, STAGES } from './Next'
import { Retry } from './Retry'
import { forecastTitle, Sky, weather, WeatherIcon } from './Sky'

const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' })

export function Home({ user, go }: { user: string; go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="home" aria-busy="true"><div className="sky" /></main>

  const left = data.exam_date ? daysUntil(data.exam_date) : null
  const most = Math.max(...data.forecast, 1)
  const saved = savedSession(user)
  const begun = data.domains.some((d) => d.seen > 0)
  return (
    <main className="home">
      <Sky clear={data.readiness} />
      <header>
        <p className="between">
          <span>{data.streak ? `${plural(data.streak, 'jour')} d'affilée` : 'Commence une série'}</span>
          <a href="#/profil">{left === null || left < 0 ? 'Choisir ma date' : left === 0 ? "Examen aujourd'hui" : `Examen dans ${plural(left, 'jour')}`}</a>
        </p>
        <h1><span className="degree">{data.readiness}<small>%</small></span>{forecastTitle(data.readiness)}</h1>
        <p>{data.readiness ? `Tu maîtrises ${data.readiness} % du programme` : 'Chaque bonne réponse dégage le ciel'}</p>
      </header>

      {!begun && <Welcome date={data.exam_date} saved={reload} go={go} />}
      {saved && (
        <button className="tile session" onClick={() => go('session/reprise')}>
          <span>
            <span className="tile-title">Reprendre</span>
            Question {saved.answers.length + 1} sur {saved.questions.length}
          </span>
          <span className="round"><Icon name="arrow" /></span>
        </button>
      )}
      <Today plan={data.plan} quiet={!!saved || !begun} go={go} />
      <button className="tile session quiet" onClick={() => go('parcours')}>
        <span>
          <span className="tile-title">Ton parcours</span>
          {plural(data.plan.done, 'étape validée', 'étapes validées')} sur {data.plan.total}
          <span className="meter" aria-hidden="true"><i style={{ width: `${(100 * data.plan.done) / data.plan.total}%` }} /></span>
        </span>
        <span className="round"><Icon name="arrow" /></span>
      </button>

      <section className="tile glass">
        <h2>Révisions à venir</h2>
        {!data.forecast.some(Boolean) ? <p>Rien à revoir cette semaine. Les questions que tu feras reviendront ici au bon moment.</p> : <ol className="week">
          {data.forecast.map((n, i) => {
            const day = new Date()
            day.setDate(day.getDate() + i)
            return (
              <li key={i}>
                <b>{n}</b>
                <span className="drop" aria-hidden="true"><i style={{ height: `${(100 * n) / most}%` }} /></span>
                {i ? weekday.format(day).replace('.', '') : 'auj.'}
              </li>
            )
          })}
        </ol>}
      </section>

      <section className="tile glass">
        <h2>Prévisions par domaine</h2>
        <ul>
          {data.domains.map((d) => (
            <li key={d.domain}>
              <button className="outlook" onClick={() => go(`session/${d.domain}`)}
                aria-label={`S'entraîner : ${DOMAINS[d.domain]!.name}, ${weather(d.mastery)}, ${d.mastery} % maîtrisé`}>
                <WeatherIcon mastery={d.mastery} />
                <span>{DOMAINS[d.domain]!.short}</span>
                <span className="meter"><i style={{ width: `${d.mastery}%` }} /></span>
                <b>{d.mastery} %</b>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

/** Une seule action : les révisions dues, puis la suite du parcours. */
function Today({ plan, quiet, go }: { plan: Plan; quiet: boolean; go: (to: string) => void }) {
  const { cards, questions, next } = plan
  const reviews = [cards && plural(cards, 'carte'), questions && plural(questions, 'question')].filter(Boolean).join(', ')
  const minutes = cards / 2 + questions * 1.5 + (next ? STAGES[next.stage].minutes : 0)
  const move = nextMove(plan)
  return (
    <section className="tile today">
      <h2 className="between"><span className="tile-title small">Aujourd'hui</span>{minutes > 0 && <span className="soft">environ {Math.max(5, 5 * Math.round(minutes / 5))} min</span>}</h2>
      <ol>
        <li className={reviews ? 'now' : 'done'}><strong>Réviser</strong><span>{reviews || 'Rien à revoir'}</span></li>
        <li className={reviews ? '' : 'now'}><strong>Avancer</strong><span>{next ? <>{next.name}<br />{STAGES[next.stage].name}</> : 'Passer un examen blanc'}</span></li>
      </ol>
      <button className={quiet ? 'secondary' : 'primary'} onClick={() => go(move.to)}>Commencer{!quiet && <Icon name="arrow" />}</button>
    </section>
  )
}

/** Premier lancement : une date pour le rythme, un test court pour le point de départ. */
function Welcome({ date, saved, go }: { date: string | null; saved: () => void; go: (to: string) => void }) {
  const [error, setError] = useState<string | null>(null)
  return (
    <section className="tile glass">
      <h2>Bienvenue</h2>
      <p>Commence par dix questions, deux par domaine, pour situer ton niveau.</p>
      <button className="primary" onClick={() => go('session/niveau')}>Faire le test de niveau<Icon name="arrow" /></button>
      {!date && (
        <form className="date-form" onSubmit={(e) => {
          e.preventDefault()
          api('profile', 'PUT', { exam_date: String(new FormData(e.currentTarget).get('date')) }).then(saved, (err: Error) => setError(err.message))
        }}>
          <label className="field">Date de ton examen, si tu la connais
            <input type="date" name="date" min={localDay()} required />
          </label>
          <button className="secondary">Enregistrer la date</button>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      )}
    </section>
  )
}
