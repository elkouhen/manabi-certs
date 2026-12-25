import type { LearningPath, Step, TopicDetail } from './api'
import { FaqList } from './Faq'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'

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
      <h1>Ton parcours</h1>
      <p className="lead">{done} {done > 1 ? 'étapes validées' : 'étape validée'} sur {steps.length}{pace && <><br />{pace}</>}</p>
      <section className="tile next-step">
        <h2>{!next ? 'Parcours terminé' : next.state === 'review' ? 'Étape à revoir' : 'Prochaine étape'}</h2>
        <p className="tile-title small">{next ? next.name : 'Passe un examen blanc'}</p>
        {next ? <>
          <Progress step={next} />
          <a className="primary" href={`#/parcours/${next.id}`}>Lire l'essentiel<Icon name="arrow" /></a>
          <a className="secondary" href={`#/session/parcours/${next.id}`}>S'entraîner</a>
        </> : <a className="primary" href="#/examen">Voir les examens<Icon name="arrow" /></a>}
      </section>
      {data.chapters.map((c, i) => (
        <section key={c.name}>
          <h2 className="between"><span>{i + 1}. {c.name}</span><span>{c.steps.filter((s) => s.state === 'done').length}/{c.steps.length}</span></h2>
          <ul className="rows">
            {c.steps.map((s) => (
              <li key={s.id}>
                <a className="row topic" href={`#/parcours/${s.id}`} aria-current={s === next ? 'step' : undefined}>
                  <span><strong>{s.name}</strong><Progress step={s} /></span>
                  <Icon name={s.state === 'done' ? 'check' : 'arrow'} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section>
        <h2>{data.chapters.length + 1}. Examen blanc</h2>
        <ul className="rows">
          <li>
            <a className="row topic" href="#/examen">
              <span><strong>Te mettre en conditions</strong><span className="soft">À la fin du parcours, ou avant pour te situer</span></span>
              <Icon name="arrow" />
            </a>
          </li>
        </ul>
      </section>
      <p className="hint">Une étape est validée quand trois questions sur quatre sont réussies. Tu peux les faire dans l'ordre que tu veux.</p>
    </main>
  )
}

function Progress({ step: s }: { step: Step }) {
  const color = s.state === 'done' ? 'right' : s.state === 'review' ? 'missed' : ''
  return (
    <>
      <span className="meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (100 * s.right) / s.goal)}%` }} /></span>
      <span className="soft"><span className={`state ${color}`}>{STATES[s.state]}</span>, {plural(s.right, 'réussie')} sur {s.state === 'done' ? s.total : `${s.goal} à atteindre`}</span>
    </>
  )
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
      <p className="lead">Lis les chiffres et les objets, puis entraîne-toi. Tu connais déjà ? Passe aux questions.</p>
      {train}
      <FaqList faq={data.faq} />
      {train}
    </main>
  )
}
