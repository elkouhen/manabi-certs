import { useState, type ReactNode } from 'react'
import type { Topic, TopicDetail } from './api'
import { FaqList, FaqPager, FaqTurn } from './Faq'
import { outOf, plural, useLoad } from './hooks'
import { CertSwitch } from './cert'
import { Icon } from './Icon'
import { MarkedSession, MarkTopic } from './Marked'
import { Retry } from './Retry'
import { t } from './lang'
import { Horizon, LinkRow, Meter } from './ui'

const STATES = { missed: t('À revoir', 'To review'), new: t('Nouvelle', 'New'), right: t('Réussie', 'Right') }
const FILTERS = { all: t('Toutes', 'All'), missed: t('À revoir', 'To review'), new: t('Nouvelles', 'New'), right: t('Réussies', 'Right') }
type Filter = keyof typeof FILTERS

// Gardés entre la liste et les questions ouvertes depuis elle.
let filterOf: { topic: string; filter: Filter } | null = null
let listed: string[] = []
/** Question qui suit dans la dernière liste affichée. */
export const nextInList = (id: string): string | undefined => {
  const at = listed.indexOf(id)
  return at < 0 ? undefined : listed[at + 1]
}

export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Choix entre les deux façons de s'entraîner. */
export function TrainingHead({ by }: { by: 'topics' | 'domains' }) {
  return (
    <>
      <CertSwitch />
      <h1>Questions</h1>
      <nav className="segments" aria-label={t('Classer les questions', 'Sort the questions')}>
        <a href="#/sujets" aria-current={by === 'topics' ? 'page' : undefined}>{t('Par service', 'By service')}</a>
        <a href="#/domaines" aria-current={by === 'domains' ? 'page' : undefined}>{t('Par domaine', 'By domain')}</a>
      </nav>
      <LinkRow alone to="session" title={t('Session mélangée', 'Mixed session')} note={t('10 questions de tous les sujets', '10 questions from every topic')} />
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
  const marked = words.length ? [] : found.filter((t) => t.marked)
  const first = words.length ? [] : found.filter((t) => t.missed > 0 && !t.marked).sort((a, b) => b.missed - a.missed).slice(0, 3)
  return (
    <main className="page wide" aria-busy={!data}>
      <TrainingHead by="topics" />
      <label className="search">
        <Icon name="search" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Chercher un service', 'Search for a service')} aria-label={t('Chercher un service', 'Search for a service')} />
      </label>
      {data && !found.length && <p className="lead" role="status">{t('Aucun service trouvé. Essaie un autre mot, comme « Kafka » ou « chiffrement ».', 'No service found. Try another word, such as “Kafka” or “encryption”.')}</p>}
      {marked.length > 0 && (
        <section>
          <h2>{t('À retravailler', 'To work on')}</h2>
          <ul className="tile list">{marked.map((t) => <TopicRow key={t.id} topic={t} />)}</ul>
          <MarkedSession />
        </section>
      )}
      {first.length > 0 && (
        <section>
          <h2>{t('À travailler en premier', 'Work on these first')}</h2>
          <ul className="tile list">{first.map((t) => <TopicRow key={t.id} topic={t} />)}</ul>
        </section>
      )}
      <div className="chapters">{groups.map((group, i) => (
        <section key={group}>
          <h2>{words.length ? group : `${i + 1}. ${group}`}</h2>
          <ul className="tile list">
            {found.filter((t) => t.group === group).map((t) => <TopicRow key={t.id} topic={t} />)}
          </ul>
        </section>
      ))}</div>
    </main>
  )
}

function TopicRow({ topic }: { topic: Topic }) {
  return (
    <li>
      <LinkRow to={`sujets/${topic.id}`} title={topic.name}
        note={<>{outOf(topic.right, topic.total, 'réussie', 'réussies', 'right')}{topic.missed > 0 && `, ${topic.missed} ${t('à revoir', 'to review')}`}</>}>
        <Meter value={(100 * topic.right) / topic.total} />
      </LinkRow>
    </li>
  )
}

/** Le ciel d'un service : la part de ses questions réussies la dernière fois. */
export function TopicHorizon({ topic, back, turn }: { topic: TopicDetail; back: { to: string; label: string }; turn?: ReactNode }) {
  const right = topic.questions.filter((q) => q.state === 'right').length
  const clear = (100 * right) / topic.questions.length
  return (
    <>
      <Horizon clear={clear} title={topic.name} back={back} turn={turn}>
        <p>{outOf(right, topic.questions.length, 'question réussie', 'questions réussies', 'questions right')}</p>
        <Meter value={clear} />
      </Horizon>
      <MarkTopic topic={topic} />
    </>
  )
}

const faqTab = (id: string) => `sujets/${id}/faq`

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
      <TopicHorizon topic={data} back={{ to: 'sujets', label: t('Tous les services', 'All services') }} turn={faq && <FaqTurn topic={data} to={faqTab} />} />
      <nav className="segments" aria-label={t('Contenu du sujet', 'Topic content')}>
        <a href={`#/sujets/${id}`} aria-current={faq ? undefined : 'page'}>{plural(data.questions.length, 'question')}</a>
        <a href={`#/sujets/${id}/faq`} aria-current={faq ? 'page' : undefined}>FAQ, {data.faq.items.length} {t('réponses', 'answers')}</a>
      </nav>
      {faq ? <><FaqList topic={id} faq={data.faq} /><FaqPager topic={data} to={faqTab} /></> : <>
      <button className="primary" onClick={() => go(`session/sujet/${id}`)}>{t(`Session de ${size} questions`, `${size}-question session`)}<Icon name="arrow" /></button>
      <div className="filters" role="group" aria-label={t('Filtrer les questions', 'Filter the questions')}>
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button key={f} aria-pressed={filter === f} disabled={!count(f)} onClick={() => choose(f)}><b>{count(f)}</b>{FILTERS[f]}</button>
        ))}
      </div>
      {!shown.length && <p className="lead" role="status">{t('Plus aucune question ici. Choisis un autre filtre.', 'No questions left here. Pick another filter.')}</p>}
      <ul className="tile list">
        {shown.map((q) => (
          <li key={q.id}>
            <a className="topic" href={`#/session/question/${q.id}/${id}`} onClick={() => { listed = shown.map((x) => x.id) }}>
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
