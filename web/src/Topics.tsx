import type { Topic, TopicDetail } from './api'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'

const STATES = { missed: 'À revoir', new: 'Nouvelle', right: 'Réussie' }

/** Choix entre les deux façons de s'entraîner. */
export function TrainingHead({ by }: { by: 'topics' | 'domains' }) {
  return (
    <>
      <h1>S'entraîner</h1>
      <nav className="segments" aria-label="Classer les questions">
        <a href="#/sujets" aria-current={by === 'topics' ? 'page' : undefined}>Par service</a>
        <a href="#/domaines" aria-current={by === 'domains' ? 'page' : undefined}>Par domaine</a>
      </nav>
    </>
  )
}

export function Topics() {
  const { data, error, reload } = useLoad<Topic[]>('topics')
  if (error) return <Retry message={error} retry={reload} />
  const groups = [...new Set(data?.map((t) => t.group))]
  return (
    <main className="page" aria-busy={!data}>
      <TrainingHead by="topics" />
      {groups.map((group) => (
        <section key={group}>
          <h2>{group}</h2>
          <ul className="rows">
            {data!.filter((t) => t.group === group).map((t) => (
              <li key={t.id}>
                <a className="row topic" href={`#/sujets/${t.id}`}>
                  <span><strong>{t.name}</strong>
                    <span className="soft">{plural(t.total, 'question')}{t.right > 0 && `, ${plural(t.right, 'réussie')}`}{t.missed > 0 && `, ${t.missed} à revoir`}</span>
                  </span>
                  <Icon name="arrow" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}

export function TopicPage({ id, faq, go }: { id: string; faq: boolean; go: (to: string) => void }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  const size = Math.min(data.questions.length, 10)
  return (
    <main className="page">
      <a className="back" href="#/sujets">Tous les services</a>
      <h1>{data.name}</h1>
      <nav className="segments" aria-label="Contenu du sujet">
        <a href={`#/sujets/${id}`} aria-current={faq ? undefined : 'page'}>{plural(data.questions.length, 'question')}</a>
        <a href={`#/sujets/${id}/faq`} aria-current={faq ? 'page' : undefined}>FAQ</a>
      </nav>
      {faq ? <Faq faq={data.faq} /> : <>
      <button className="primary" onClick={() => go(`session/sujet/${id}`)}>Session de {size} questions<Icon name="arrow" /></button>
      <ul className="rows">
        {data.questions.map((q) => (
          <li key={q.id}>
            <a className="row topic" href={`#/session/question/${q.id}/${id}`}>
              <span>
                <span className={`state ${q.state}`}>{STATES[q.state]}</span>
                <span className="excerpt" lang="en">{q.stem}</span>
              </span>
              <Icon name="arrow" />
            </a>
          </li>
        ))}
      </ul>
      </>}
    </main>
  )
}

function Faq({ faq }: { faq: TopicDetail['faq'] }) {
  return (
    <>
      <div className="rows">
        {faq.items.map((item) => (
          <details key={item.q} className="row faq">
            <summary>{item.q.replace(' ?', '\u00a0?')}<Icon name="plus" /></summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
      <a className="back" href={faq.doc} target="_blank" rel="noreferrer">Lire la documentation AWS</a>
    </>
  )
}
