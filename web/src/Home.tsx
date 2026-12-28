import { useState } from 'react'
import { api, localDay, savedSession, type Dashboard, type Plan } from './api'
import { CertSwitch, FirstChoice } from './cert'
import { domain, sheet } from './certs'
import { dayPart, dayTitle, Week } from './Day'
import { daysUntil, outOf, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { MarkedTile } from './Marked'
import { about, CARD_MINUTES, nextMove, QUESTION_MINUTES, STAGES } from './Next'
import { useWash } from './theme'
import { Retry } from './Retry'
import { level, Maru, readyTitle, Ring } from './Ring'
import { locale, percent, t } from './lang'
import { Meter } from './ui'

const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' })

export function Home({ user, go }: { user: string; go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Dashboard>('dashboard')
  useWash(!!data)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="home" aria-busy="true" />

  const left = data.exam_date ? daysUntil(data.exam_date) : null
  const most = Math.max(...data.forecast, 1)
  const answers = data.week.at(-1)!
  const saved = savedSession(user)
  const begun = data.domains.some((d) => d.seen > 0)
  return (
    <main className="home">
      <header className="wash">
        <p className="between"><span className="brand">Manabi</span><CertSwitch /></p>
        <p className="between">
          <span>{data.streak ? t(`${plural(data.streak, 'jour')} d'affilée`, `${data.streak}-day streak`) : begun ? t('Relance ta série', 'Restart your streak') : t('Commence une série', 'Start a streak')}</span>
          <a href="#/profil">{left === null || left < 0 ? t('Choisir ma date', 'Set my date') : left === 0 ? t("Examen aujourd'hui", 'Exam today') : t(`Examen dans ${plural(left, 'jour')}`, `Exam in ${plural(left, 'day')}`)}</a>
        </p>
        <h1><Maru value={dayPart(answers)}><span className="degree">{answers}<small>{answers < 10 ? t('sur 10', 'of 10') : 'questions'}</small></span></Maru>{dayTitle(answers)}</h1>
        <Week days={data.week} />
      </header>

      <div className="cols">
        <div className="home-col">
          {!begun && <Welcome date={data.exam_date} saved={reload} go={go} />}
          {saved && (
            <button className="tile session" onClick={() => go('session/reprise')}>
              <span>
                <span className="tile-title">{t('Reprendre', 'Resume')}</span>
                Question {saved.answers.length + 1} {t('sur', 'of')} {saved.questions.length}
              </span>
              <span className="round"><Icon name="arrow" /></span>
            </button>
          )}
          <Today plan={data.plan} begun={answers > 0} quiet={!!saved || !begun} go={go} />
          <button className="tile session quiet" onClick={() => go('parcours')}>
            <span>
              <span className="tile-title">{t('Ton parcours', 'Your path')}</span>
              {outOf(data.plan.done, data.plan.total, 'étape validée', 'étapes validées', 'steps passed')}
              <Meter value={(100 * data.plan.done) / data.plan.total} />
            </span>
            <span className="round"><Icon name="arrow" /></span>
          </button>
        </div>

        <div className="home-col">
          <MarkedTile list={data.marked} />
          <section className="tile">
            <h2>{t('Révisions à venir', 'Upcoming reviews')}</h2>
            {!data.forecast.some(Boolean) ? <p>{t('Rien à revoir cette semaine. Les questions que tu feras reviendront ici au bon moment.', 'Nothing to review this week. The questions you answer will come back here at the right time.')}</p> : <ol className="week">
              {data.forecast.map((n, i) => {
                const day = new Date()
                day.setDate(day.getDate() + i)
                return (
                  <li key={i}>
                    <b>{n}</b>
                    <span className="drop" aria-hidden="true"><i style={{ height: `${(100 * n) / most}%` }} /></span>
                    {i ? weekday.format(day).replace('.', '') : t('auj.', 'today')}
                  </li>
                )
              })}
            </ol>}
          </section>

          <section className="tile">
            <h2>{readyTitle(data.readiness)}</h2>
            <p>{t(`Tu maîtrises ${data.readiness} % du programme.`, `You have mastered ${data.readiness}% of the syllabus.`)}</p>
            <ul>
              {data.domains.map((d) => (
                <li key={d.domain}>
                  <button className="outlook" onClick={() => go(`session/${d.domain}`)}
                    aria-label={t(`S'entraîner : ${domain(d.domain).name}, ${level(d.mastery)}, ${d.mastery} % maîtrisé`, `Practice: ${domain(d.domain).name}, ${level(d.mastery)}, ${d.mastery}% mastered`)}>
                    <Ring value={d.mastery} />
                    <span>{domain(d.domain).short}</span>
                    <span className="soft">{level(d.mastery)}</span>
                    <b>{percent(d.mastery)}</b>
                  </button>
                </li>
              ))}
            </ul>
            <a className="guide" href="#/programme">{t("Ce que l'examen attend", 'What the exam expects')}</a>
          </section>
        </div>
      </div>
      <a className="link about" href="#/apropos">{t('À propos de Manabi', 'About Manabi')}</a>
    </main>
  )
}

/** Une seule action : les révisions dues, puis la suite du parcours. */
function Today({ plan, begun, quiet, go }: { plan: Plan; begun: boolean; quiet: boolean; go: (to: string) => void }) {
  const { cards, questions, next } = plan
  const reviews = [cards && plural(cards, t('carte', 'card')), questions && plural(questions, 'question')].filter(Boolean).join(', ')
  const minutes = cards * CARD_MINUTES + questions * QUESTION_MINUTES + (next ? STAGES[next.stage].minutes : 0)
  const move = nextMove(plan)
  return (
    <section className="tile today">
      <h2 className="between"><span className="tile-title">{t("Aujourd'hui", 'Today')}</span>{minutes > 0 && <span className="soft">{about(minutes)}</span>}</h2>
      <ol>
        <li className={reviews ? 'now' : 'done'}><strong>{t('Réviser', 'Review')}</strong><span>{reviews || t('Rien à revoir', 'Nothing to review')}</span></li>
        <li className={reviews ? '' : 'now'}><strong>{t('Avancer', 'Continue')}</strong><span>{next ? <>{next.name}<br />{STAGES[next.stage].name}</> : t('Passer un examen blanc', 'Take a practice exam')}</span></li>
      </ol>
      <button className={quiet ? 'secondary' : 'primary'} onClick={() => go(move.to)}>{begun ? t('Continuer', 'Continue') : t('Commencer', 'Start')}{!quiet && <Icon name="arrow" />}</button>
    </section>
  )
}

/** Premier lancement : la certification, un test court pour le point de départ, une date pour le rythme. */
function Welcome({ date, saved, go }: { date: string | null; saved: () => void; go: (to: string) => void }) {
  const [error, setError] = useState<string | null>(null)
  return (
    <section className="tile">
      <h2>{t('Bienvenue', 'Welcome')}</h2>
      <FirstChoice />
      <p>{t(`Commence par ${2 * sheet().domains.length} questions, deux par domaine, pour situer ton niveau.`, `Start with ${2 * sheet().domains.length} questions, two per domain, to see where you stand.`)}</p>
      <button className="primary" onClick={() => go('session/niveau')}>{t('Faire le test de niveau', 'Take the placement test')}<Icon name="arrow" /></button>
      <a className="guide" href="#/programme">{t("Voir d'abord ce que l'examen attend", 'First see what the exam expects')}</a>
      {!date && (
        <form className="date-form" onSubmit={(e) => {
          e.preventDefault()
          api('profile', 'PUT', { exam_date: String(new FormData(e.currentTarget).get('date')) }).then(saved, (err: Error) => setError(err.message))
        }}>
          <label className="field">{t('Date de ton examen, si tu la connais', 'Date of your exam, if you know it')}
            <input type="date" name="date" min={localDay()} required />
          </label>
          <button className="secondary">{t('Enregistrer la date', 'Save the date')}</button>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      )}
    </section>
  )
}
