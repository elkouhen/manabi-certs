import { recordLearning, type LearningPath, type Step, type TopicDetail } from './api'
import { FaqList } from './Faq'
import { daysUntil, plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { STAGES } from './Next'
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
          <Stages step={next} />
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

/** Les trois temps d'une étape. Le premier à faire est mis en avant, les autres restent ouverts. */
function Stages({ step: s }: { step: Step }) {
  const finished = { read: s.read, memorize: s.known >= s.cards, train: s.state === 'done' }
  const note = {
    read: s.read ? 'Lu' : 'En quatre temps',
    memorize: `${plural(Math.min(s.known, s.cards), 'carte sue', 'cartes sues')} sur ${s.cards}`,
    train: `${plural(s.right, 'question réussie', 'questions réussies')} sur ${s.goal}`,
  }
  return (
    <ul className="stages">
      {(['read', 'memorize', 'train'] as const).map((stage) => (
        <li key={stage}>
          <a href={`#/${STAGES[stage].to(s.id)}`} aria-current={stage === s.stage ? 'step' : undefined}>
            <span><strong>{STAGES[stage].name}</strong><span>{note[stage]}</span></span>
            <Icon name={finished[stage] ? 'check' : 'arrow'} />
          </a>
        </li>
      ))}
    </ul>
  )
}

function Status({ step: s }: { step: Step }) {
  const color = s.state === 'done' ? 'right' : s.state === 'review' ? 'missed' : ''
  return <span className="soft"><span className={`state ${color}`}>{STATES[s.state]}</span>{s.state !== 'new' && `, ${s.right} sur ${s.state === 'done' ? s.total : s.goal}`}</span>
}

/** Premier temps d'une étape : lire l'essentiel, puis passer aux cartes. */
export function PathStep({ id, go }: { id: string; go: (to: string) => void }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  return (
    <main className="page">
      <a className="back" href="#/parcours">Ton parcours</a>
      <h1>{data.name}</h1>
      <FaqList topic={id} faq={data.faq} then={
        <button className="primary" onClick={() => { void recordLearning(`${id}:lu`, true); go(`cartes/${id}`) }}>J'ai lu, mémoriser<Icon name="arrow" /></button>
      } />
      <a className="back" href={`#/session/parcours/${id}`}>Tu connais déjà ? Passe aux questions</a>
    </main>
  )
}
