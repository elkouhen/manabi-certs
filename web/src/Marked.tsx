import { useState } from 'react'
import { recordLearning, type Dashboard, type TopicDetail } from './api'
import { bySubject } from './certs'
import { Icon } from './Icon'
import { plural } from './hooks'
import { t } from './lang'

/** L'élève marque lui-même un service qu'il connaît mal, pour y revenir. */
export function MarkTopic({ topic }: { topic: TopicDetail }) {
  const [mine, setMine] = useState<boolean | null>(null)
  const on = mine ?? topic.marked
  function toggle() {
    setMine(!on)
    // La page gardée en mémoire suit : sinon l'ancien état réapparaîtrait un instant au retour.
    topic.marked = !on
    void recordLearning(`${topic.id}:retravailler`, !on)
  }
  return (
    <button className="flag" aria-pressed={on} onClick={toggle}>
      <Icon name="bookmark" />{on ? t('À retravailler, retirer', 'To work on, remove') : t('Marquer à retravailler', 'Mark to work on')}
    </button>
  )
}

/** Dix questions prises dans tous les services marqués. */
export function MarkedSession() {
  return <a className="secondary" href="#/session/marques">{t("M'y entraîner", 'Practice these')}</a>
}

const SHOWN = 4

/** Accueil : les services marqués, à un geste de leur leçon. */
export function MarkedTile({ list }: { list: Dashboard['marked'] }) {
  if (!list.length) return null
  return (
    <section className="tile glass marked">
      <h2>{t('À retravailler', 'To work on')}</h2>
      <ul>{list.slice(0, SHOWN).map((m) => <li key={m.id}><a href={`#/parcours/${m.id}`}>{m.name}<Icon name="arrow" /></a></li>)}</ul>
      {list.length > SHOWN && <a className="link" href="#/sujets">{bySubject() ? t(`Voir les ${list.length} sujets`, `See all ${plural(list.length, 'topic')}`) : t(`Voir les ${list.length} services`, `See all ${plural(list.length, 'service')}`)}</a>}
      <MarkedSession />
    </section>
  )
}
