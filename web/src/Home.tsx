import { DOMAINS, type Dashboard } from './api'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'
import { forecastTitle, Sky, weather, WeatherIcon } from './Sky'

const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' })

export function Home({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="home" aria-busy="true"><div className="sky" /></main>

  const left = data.exam_date ? daysUntil(data.exam_date) : null
  const done = data.today.answers
  const unseen = data.domains.reduce((n, d) => n + d.total - d.seen, 0)
  const fresh = Math.min(10 - Math.min(data.due, 7), unseen)
  const reviews = 10 - fresh
  const mix = [reviews && plural(reviews, 'révision'), fresh && (reviews ? plural(fresh, 'nouvelle') : '10 nouvelles questions')]
    .filter(Boolean).join(', ')
  const most = Math.max(...data.forecast, 1)
  return (
    <main className="home">
      <Sky clear={data.readiness} />
      <header>
        <p className="between">
          <span>{data.streak ? `${plural(data.streak, 'jour')} d'affilée` : 'Commence une série'}</span>
          <a href="#/profil">{left === null || left < 0 ? "Choisir ma date d'examen" : left === 0 ? "Examen aujourd'hui" : `Examen dans ${plural(left, 'jour')}`}</a>
        </p>
        <h1><span className="degree">{data.readiness}<small>%</small></span>{forecastTitle(data.readiness)}</h1>
        <p>{data.readiness ? `Tu maîtrises ${data.readiness} % du programme` : 'Chaque bonne réponse dégage le ciel'}</p>
      </header>

      <button className="tile session" onClick={() => go('session')}>
        <span>
          <span className="tile-title">{done >= 10 ? 'Encore dix questions' : 'Session du jour'}</span>
          {mix}, 15 min
        </span>
        <span className="round"><Icon name="arrow" /></span>
      </button>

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

      <section className="tile glass">
        <h2>Révisions à venir</h2>
        <ol className="week">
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
        </ol>
      </section>
    </main>
  )
}
