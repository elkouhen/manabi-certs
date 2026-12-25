import type { LearningPath, Step, TopicDetail } from './api'
import { FaqList } from './Faq'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'
import { Sky, WeatherIcon } from './Sky'

const STATES: Record<Step['state'], string> = { new: 'À faire', started: 'En cours', done: 'Validée', review: 'À revoir' }

/** Étapes par semaine pour finir avant l'examen. Rien sans date, ou une fois la date passée. */
export function pathPace(left: number, exam: string | null): string | null {
  const days = exam ? daysUntil(exam) : 0
  if (!left || days < 1) return null
  return days <= 7
    ? `${plural(left, 'étape')} avant ton examen, dans ${plural(days, 'jour')}`
    : `${plural(Math.ceil(left / (days / 7)), 'étape')} par semaine d'ici ton examen`
}

/** Le parcours : la prochaine étape, puis tous les chapitres. Rien n'est bloqué. */
export function Path() {
  const { data, error, reload } = useLoad<LearningPath>('path')
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  const steps = data.chapters.flatMap((c) => c.steps)
  const done = steps.filter((s) => s.state === 'done').length
  const next = steps.find((s) => s.state !== 'done')
  const pace = pathPace(steps.length - done, data.exam_date)
  return (
    <main className="page">
      <a className="back" href="#/">Accueil</a>
      <header className="hero path-hero">
        <Sky clear={(100 * done) / steps.length} />
        <h1>Ton parcours</h1>
        <p><b>{plural(done, 'étape validée', 'étapes validées')} sur {steps.length}</b>{pace}</p>
      </header>
      <section className="tile next-step">
        <h2>{!next ? 'Parcours terminé' : next.state === 'review' ? 'Étape à revoir' : 'Prochaine étape'}</h2>
        <p className="tile-title small">{next ? next.name : 'Passe un examen blanc'}</p>
        {next ? <>
          <span className="meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (100 * next.right) / next.goal)}%` }} /></span>
          <p className="soft">{plural(next.right, 'question réussie', 'questions réussies')} sur {next.goal} pour la valider</p>
          <a className="primary" href={`#/parcours/${next.id}`}>Lire l'essentiel<Icon name="arrow" /></a>
          <a className="secondary" href={`#/session/parcours/${next.id}`}>S'entraîner</a>
        </> : <a className="primary" href="#/examen">Voir les examens<Icon name="arrow" /></a>}
      </section>
      {data.chapters.map((c, i) => (
        <section key={c.name}>
          <h2 className="between"><span>{i + 1}. {c.name}</span><span>{c.steps.filter((s) => s.state === 'done').length}/{c.steps.length}</span></h2>
          <ul className="tile trail">
            {c.steps.map((s) => (
              <li key={s.id}>
                <a href={`#/parcours/${s.id}`} aria-current={s === next ? 'step' : undefined}>
                  <span className={`node ${s.state}`}><WeatherIcon mastery={sky(s)} /></span>
                  <span><strong>{s.name}</strong><Status step={s} /></span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section>
        <h2>{data.chapters.length + 1}. Examen blanc</h2>
        <a className="row topic" href="#/examen">
          <span><strong>Te mettre en conditions</strong><span className="soft">À la fin, ou plus tôt pour te situer</span></span>
          <Icon name="arrow" />
        </a>
      </section>
      <p className="hint">Une étape est validée quand trois questions sur quatre sont réussies. Tu peux les faire dans l'ordre que tu veux.</p>
    </main>
  )
}

/** Couvert au départ, soleil une fois l'étape validée. La pluie ne signale qu'une étape à revoir. */
const sky = (s: Step) => (s.state === 'done' ? 100 : s.state === 'review' ? 10 : s.right * 2 >= s.goal ? 60 : 30)

function Status({ step: s }: { step: Step }) {
  const color = s.state === 'done' ? 'right' : s.state === 'review' ? 'missed' : ''
  return <span className="soft"><span className={`state ${color}`}>{STATES[s.state]}</span>{s.state !== 'new' && `, ${s.right} sur ${s.state === 'done' ? s.total : s.goal}`}</span>
}

/** Une étape : lire l'essentiel, puis s'entraîner. */
export function PathStep({ id }: { id: string }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  const train = <a className="primary" href={`#/session/parcours/${id}`}>S'entraîner : {Math.min(data.questions.length, 10)} questions<Icon name="arrow" /></a>
  return (
    <main className="page">
      <a className="back" href="#/parcours">Ton parcours</a>
      <h1>{data.name}</h1>
      <FaqList faq={data.faq} then={train} />
      <a className="back" href={`#/session/parcours/${id}`}>Tu connais déjà ? Passe aux questions</a>
    </main>
  )
}
