import { useState } from 'react'
import type { Topic, TopicDetail } from './api'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'

const STATES = { missed: 'À revoir', new: 'Nouvelle', right: 'Réussie' }
const FILTERS = { all: 'Toutes', missed: 'À revoir', new: 'Nouvelles', right: 'Réussies' }
type Filter = keyof typeof FILTERS

// Gardés entre la liste et les questions ouvertes depuis elle.
let filterOf: { topic: string; filter: Filter } | null = null
let listed: string[] = []
/** Question qui suit dans la dernière liste affichée. */
export const nextInList = (id: string): string | undefined => {
  const at = listed.indexOf(id)
  return at < 0 ? undefined : listed[at + 1]
}

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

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
  const [search, setSearch] = useState('')
  if (error) return <Retry message={error} retry={reload} />
  const words = plain(search).split(/\s+/).filter(Boolean)
  const found = data?.filter((t) => {
    const text = plain(`${t.name} ${t.group} ${t.keywords}`)
    return words.every((w) => text.includes(w))
  }) ?? []
  const groups = [...new Set(found.map((t) => t.group))]
  const first = words.length ? [] : found.filter((t) => t.missed > 0).sort((a, b) => b.missed - a.missed).slice(0, 3)
  return (
    <main className="page" aria-busy={!data}>
      <TrainingHead by="topics" />
      <label className="search">
        <Icon name="search" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Chercher un service" aria-label="Chercher un service" />
      </label>
      {data && !found.length && <p className="lead" role="status">Aucun service trouvé. Essaie un autre mot, comme « Kafka » ou « chiffrement ».</p>}
      {first.length > 0 && (
        <section>
          <h2>À travailler en premier</h2>
          <ul className="rows">{first.map((t) => <TopicRow key={t.id} topic={t} />)}</ul>
        </section>
      )}
      {groups.map((group) => (
        <section key={group}>
          <h2>{group}</h2>
          <ul className="rows">
            {found.filter((t) => t.group === group).map((t) => <TopicRow key={t.id} topic={t} />)}
          </ul>
        </section>
      ))}
    </main>
  )
}

function TopicRow({ topic: t }: { topic: Topic }) {
  return (
    <li>
      <a className="row topic" href={`#/sujets/${t.id}`}>
        <span><strong>{t.name}</strong>
          <span className="meter" aria-hidden="true"><i style={{ width: `${(100 * t.right) / t.total}%` }} /></span>
          <span className="soft">{plural(t.right, 'réussie')} sur {t.total}{t.missed > 0 && `, ${t.missed} à revoir`}</span>
        </span>
        <Icon name="arrow" />
      </a>
    </li>
  )
}

export function TopicPage({ id, faq, go }: { id: string; faq: boolean; go: (to: string) => void }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  const [filter, setFilter] = useState<Filter>(filterOf?.topic === id ? filterOf.filter : 'all')
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  const size = Math.min(data.questions.length, 10)
  const shown = data.questions.filter((q) => filter === 'all' || q.state === filter)
  const count = (f: Filter) => (f === 'all' ? data.questions.length : data.questions.filter((q) => q.state === f).length)
  function choose(f: Filter) {
    filterOf = { topic: id, filter: f }
    setFilter(f)
  }
  return (
    <main className="page">
      <a className="back" href="#/sujets">Tous les services</a>
      <h1>{data.name}</h1>
      <nav className="segments" aria-label="Contenu du sujet">
        <a href={`#/sujets/${id}`} aria-current={faq ? undefined : 'page'}>{plural(data.questions.length, 'question')}</a>
        <a href={`#/sujets/${id}/faq`} aria-current={faq ? 'page' : undefined}>FAQ</a>
      </nav>
      {faq ? <FaqList faq={data.faq} /> : <>
      <button className="primary" onClick={() => go(`session/sujet/${id}`)}>Session de {size} questions<Icon name="arrow" /></button>
      <div className="filters" role="group" aria-label="Filtrer les questions">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button key={f} aria-pressed={filter === f} disabled={!count(f)} onClick={() => choose(f)}>{FILTERS[f]} {count(f)}</button>
        ))}
      </div>
      {!shown.length && <p className="lead" role="status">Plus aucune question ici. Choisis un autre filtre.</p>}
      <ul className="rows">
        {shown.map((q) => (
          <li key={q.id}>
            <a className="row topic" href={`#/session/question/${q.id}/${id}`} onClick={() => { listed = shown.map((x) => x.id) }}>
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

export function FaqList({ faq }: { faq: TopicDetail['faq'] }) {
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
