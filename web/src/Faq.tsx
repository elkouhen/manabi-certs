import { useState } from 'react'
import type { Topic, TopicDetail } from './api'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { Retry } from './Retry'
import { plain } from './Topics'

type Entry = Pick<Topic, 'id' | 'name' | 'group' | 'keywords'> & { faq: TopicDetail['faq'] }

// Gardée quand on ouvre un service puis qu'on revient.
let lastSearch = ''

function FaqHead({ by }: { by: 'services' | 'architectures' }) {
  return (
    <>
      <h1>FAQ</h1>
      <nav className="segments" aria-label="Contenu de la FAQ">
        <a href="#/faq" aria-current={by === 'services' ? 'page' : undefined}>Par service</a>
        <a href="#/faq/architectures" aria-current={by === 'architectures' ? 'page' : undefined}>Architectures</a>
      </nav>
    </>
  )
}

/** Toutes les architectures de référence, service par service. */
export function Architectures() {
  const { data, error, reload } = useLoad<Entry[]>('faq')
  if (error) return <Retry message={error} retry={reload} />
  return (
    <main className="page" aria-busy={!data}>
      <FaqHead by="architectures" />
      <p className="lead">Les assemblages de services à reconnaître dans un énoncé.</p>
      {data?.map((e) => <section key={e.id}><h2>{e.name}</h2><Flows architectures={e.faq.architectures} /></section>)}
    </main>
  )
}

/** Toutes les FAQ : par service, ou par recherche dans les questions et les réponses. */
export function Faq() {
  const { data, error, reload } = useLoad<Entry[]>('faq')
  const [search, setSearch] = useState(lastSearch)
  if (error) return <Retry message={error} retry={reload} />
  const words = plain(search).split(/\s+/).filter(Boolean)
  const has = (text: string) => words.every((w) => plain(text).includes(w))
  const services = (data ?? []).filter((e) => has(`${e.name} ${e.group} ${e.keywords}`))
  const answers = words.length === 0 ? [] : (data ?? [])
    .map((e) => ({ ...e, items: e.faq.items.filter((i) => has(`${i.q} ${i.a}`)), objects: e.faq.objects.filter((o) => has(`${o.name} ${o.what}`)),
      numbers: e.faq.numbers.filter((n) => has(`${n.value} ${n.what}`)),
      architectures: e.faq.architectures.filter((a) => has(`${a.name} ${a.flow.join(' ')} ${a.what}`)) }))
    .filter((e) => e.items.length + e.objects.length + e.numbers.length + e.architectures.length)
  const total = answers.reduce((n, e) => n + e.items.length + e.objects.length + e.numbers.length + e.architectures.length, 0)
  const groups = [...new Set(services.map((e) => e.group))]
  return (
    <main className="page" aria-busy={!data}>
      <FaqHead by="services" />
      <label className="search">
        <Icon name="search" />
        <input type="search" value={search} onChange={(e) => { lastSearch = e.target.value; setSearch(e.target.value) }}
          placeholder="Objet, service, mot" aria-label="Chercher dans les FAQ" />
      </label>
      {words.length > 0 && data && (
        <p className="lead" role="status">
          {total ? `${plural(total, 'résultat')} pour « ${search.trim()} »` : services.length ? 'Aucune réponse avec ces mots, mais ce service correspond.' : 'Rien trouvé. Essaie un mot plus court, comme « quota » ou « chiffrement ».'}
        </p>
      )}
      {words.length > 0 && services.length > 0 && (
        <section><h2>Services</h2><ul className="rows">{services.map((e) => <ServiceRow key={e.id} entry={e} />)}</ul></section>
      )}
      {answers.map((e) => (
        <section key={e.id}><h2>{e.name}</h2>{e.architectures.length > 0 && <Flows architectures={e.architectures} />}{e.numbers.length > 0 && <Numbers numbers={e.numbers} />}{e.objects.length > 0 && <Objects objects={e.objects} />}<Items items={e.items} /></section>
      ))}
      {words.length === 0 && groups.map((group) => (
        <section key={group}>
          <h2>{group}</h2>
          <ul className="rows">{services.filter((e) => e.group === group).map((e) => <ServiceRow key={e.id} entry={e} />)}</ul>
        </section>
      ))}
    </main>
  )
}

function ServiceRow({ entry: e }: { entry: Entry }) {
  return (
    <li>
      <a className="row topic" href={`#/faq/${e.id}`}>
        <span><strong>{e.name}</strong><span className="soft">{plural(e.faq.architectures.length, 'architecture')}, {plural(e.faq.numbers.length, 'chiffre')}, {plural(e.faq.objects.length, 'objet')}, {plural(e.faq.items.length, 'réponse')}</span></span>
        <Icon name="arrow" />
      </a>
    </li>
  )
}

export function FaqTopic({ id }: { id: string }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true" />
  return (
    <main className="page">
      <a className="back" href="#/faq">Toutes les FAQ</a>
      <h1>{data.name}</h1>
      <FaqList faq={data.faq} />
      <a className="primary" href={`#/sujets/${id}`}>Voir les {data.questions.length} questions<Icon name="arrow" /></a>
    </main>
  )
}

export function FaqList({ faq }: { faq: TopicDetail['faq'] }) {
  return (
    <>
      <h2>Architectures de référence</h2>
      <Flows architectures={faq.architectures} />
      <h2>Chiffres à connaître</h2>
      <Numbers numbers={faq.numbers} />
      <p className="hint">Relevés dans la documentation AWS en décembre 2026.</p>
      <h2>Objets à connaître</h2>
      {[...new Set(faq.objects.map((o) => o.group))].map((group) => (
        <section key={group} className="family">
          <h3>{group}</h3>
          <Objects objects={faq.objects.filter((o) => o.group === group)} />
        </section>
      ))}
      <h2>Questions fréquentes</h2>
      <Items items={faq.items} />
      <a className="back" href={faq.doc} target="_blank" rel="noreferrer">Lire la documentation AWS</a>
    </>
  )
}

function Flows({ architectures }: { architectures: TopicDetail['faq']['architectures'] }) {
  return (
    <ul className="rows">
      {architectures.map((a) => (
        <li key={a.name} className="tile flow">
          <h3>{a.name}</h3>
          <ol>{a.flow.map((step, i) => <li key={i}>{step}</li>)}</ol>
          <p>{a.what}</p>
          <a href={a.doc} target="_blank" rel="noreferrer" aria-label={`Documentation AWS : ${a.name}`}>Voir dans la documentation AWS</a>
        </li>
      ))}
    </ul>
  )
}

function Numbers({ numbers }: { numbers: TopicDetail['faq']['numbers'] }) {
  return (
    <dl className="tile numbers">
      {numbers.map((n) => <div key={n.value + n.what}><dt>{n.value}</dt><dd>{n.what}</dd></div>)}
    </dl>
  )
}

function Objects({ objects }: { objects: TopicDetail['faq']['objects'] }) {
  return (
    <dl className="tile objects">
      {objects.map((o) => <div key={o.name}><dt lang="en">{o.name}</dt><dd>{o.what}</dd></div>)}
    </dl>
  )
}

function Items({ items }: { items: TopicDetail['faq']['items'] }) {
  return (
    <div className="rows">
      {items.map((item) => (
        <details key={item.q} className="row faq">
          <summary>{item.q.replace(' ?', '\u00a0?')}<Icon name="plus" /></summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  )
}
