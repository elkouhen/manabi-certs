import { recordLearning, type LearningPath, type Step, type TopicDetail } from './api'
import { FaqList } from './Faq'
import { daysUntil, outOf, plural, useLoad } from './hooks'
import { sheet } from './certs'
import { Icon } from './Icon'
import { STAGES } from './Next'
import { Retry } from './Retry'
import { Ring } from './Ring'
import { TopicHead } from './Topics'
import { t } from './lang'
import { Head, LinkRow } from './ui'

const STATES: Record<Step['state'], string> = { new: t('À faire', 'To do'), started: t('En cours', 'In progress'), done: t('Validée', 'Passed'), review: t('À revoir', 'To review') }

/** Étapes par semaine pour finir avant l'examen. Rien sans date, ou une fois la date passée. */
export function pathPace(left: number, exam: string | null): string | null {
  const days = exam ? daysUntil(exam) : 0
  if (!left || days < 1) return null
  return days <= 7
    ? t(`${plural(left, 'étape')} avant ton examen, dans ${plural(days, 'jour')}`, `${plural(left, 'step')} before your exam, in ${plural(days, 'day')}`)
    : t(`${plural(Math.ceil(left / (days / 7)), 'étape')} par semaine d'ici ton examen`, `${plural(Math.ceil(left / (days / 7)), 'step')} a week until your exam`)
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
    <main className="page wide">
      <Head value={(100 * done) / steps.length} title={t('Ton parcours', 'Your path')} back={{ to: '', label: t('Accueil', 'Home') }}>
        <p>{outOf(done, steps.length, 'étape validée', 'étapes validées', 'steps passed')}{pace && <><br />{pace}</>}</p>
      </Head>
      <section className="tile next-step">
        <div>
          <h2 className="soft">{!next ? t('Parcours terminé', 'Path complete') : next.state === 'review' ? t('Étape à revoir', 'Step to review') : t('Prochaine étape', 'Next step')}</h2>
          <p className="tile-title">{next ? next.name : sheet().noExam ? t('Continue avec une session mélangée', 'Continue with a mixed session') : t('Passe un examen blanc', 'Take a practice exam')}</p>
        </div>
        {next ? <Stages step={next} /> : sheet().noExam ? <a className="primary" href="#/session">{t('Session mélangée', 'Mixed session')}<Icon name="arrow" /></a> : <a className="primary" href="#/examen">{t('Voir les examens', 'See the exams')}<Icon name="arrow" /></a>}
      </section>
      <div className="chapters">{data.chapters.map((c, i) => (
        <section key={c.name}>
          <h2 className="between"><span>{i + 1}. {c.name}</span><span>{c.steps.filter((s) => s.state === 'done').length}/{c.steps.length}</span></h2>
          <ul className="tile trail">
            {c.steps.map((s) => (
              <li key={s.id}>
                <a href={`#/parcours/${s.id}`} aria-current={s === next ? 'step' : undefined}>
                  <span className={`node ${s.state}`}><Ring value={part(s)} /></span>
                  <span><strong>{s.name}</strong><Status step={s} /></span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}</div>
      {!sheet().noExam && <section>
        <h2>{data.chapters.length + 1}. {t('Examen blanc', 'Practice exam')}</h2>
        <LinkRow alone to="examen" title={t('Te mettre en conditions', 'Get into exam conditions')} note={t('À la fin, ou plus tôt pour te situer', 'At the end, or earlier to see where you stand')} />
      </section>}
      <p className="hint">{t("Une étape est validée quand trois questions sur quatre sont réussies. Tu peux les faire dans l'ordre que tu veux.", 'A step is passed when three questions out of four are right. You can take them in any order.')}</p>
    </main>
  )
}

/** Vide au départ, fermé une fois l'étape validée, et seulement là. */
const part = (s: Step) => (s.state === 'done' ? 100 : Math.min(90, (100 * s.right) / s.goal))

/** Les trois temps d'une étape. Le premier à faire est mis en avant, les autres restent ouverts. */
function Stages({ step: s }: { step: Step }) {
  const finished = { read: s.read, memorize: s.known >= s.cards, train: s.state === 'done' }
  const note = {
    read: s.read ? t('Lu', 'Read') : t('En quatre temps', 'In four parts'),
    memorize: outOf(Math.min(s.known, s.cards), s.cards, 'carte sue', 'cartes sues', 'cards known'),
    train: outOf(s.right, s.goal, 'question réussie', 'questions réussies', 'questions right'),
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
  return <span className="soft"><span className={`state ${color}`}>{STATES[s.state]}</span>{s.state !== 'new' && `, ${s.right} ${t('sur', 'of')} ${s.state === 'done' ? s.total : s.goal}`}</span>
}

/** Premier temps d'une étape : lire l'essentiel, puis passer aux cartes. */
export function PathStep({ id, go }: { id: string; go: (to: string) => void }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  return (
    <main className="page">
      <TopicHead topic={data} back={{ to: 'parcours', label: t('Ton parcours', 'Your path') }} />
      <FaqList topic={id} faq={data.faq} known={data.known} then={
        <button className="primary" onClick={() => { void recordLearning(`${id}:lu`, true); go(`cartes/${id}`) }}>{t("J'ai lu, mémoriser", 'Done reading, memorize')}<Icon name="arrow" /></button>
      } />
      <a className="link" href={`#/session/parcours/${id}`}>{t('Tu connais déjà ? Passe aux questions', 'Know it already? Go to the questions')}</a>
    </main>
  )
}
