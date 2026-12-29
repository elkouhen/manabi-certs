import type { Domain } from './api'
import { domain } from './certs'
import { Icon } from './Icon'
import { percent, t } from './lang'
import { Dial, level, rank } from './Ring'

/** Le domaine qui a le plus à rapporter : son poids à l'examen, fois ce qui reste à maîtriser. Rien avant la première réponse. */
export function advised(domains: Domain[]) {
  if (!domains.some((d) => d.seen > 0)) return null
  const gain = (d: Domain) => d.weight * (100 - d.mastery)
  const best = domains.reduce((a, b) => (gain(b) > gain(a) ? b : a))
  return gain(best) > 0 ? best.domain : null
}

/** Un domaine : où il en est, et une session de dix questions au toucher. `full` : nom complet et questions vues. */
export function DomainBlock({ d, first, full, onClick }: { d: Domain; first: boolean; full?: boolean; onClick: () => void }) {
  const { name, short, icon } = domain(d.domain)
  const todo = t('À travailler', 'Work on this')
  return (
    <button className={full ? 'outlook domain' : 'outlook'} data-domain={d.domain} data-advised={first || undefined} onClick={onClick}
      aria-label={t(`S'entraîner : ${name}, ${level(d.mastery)}, ${d.mastery} % maîtrisé`, `Practice: ${name}, ${level(d.mastery)}, ${d.mastery}% mastered`) + (first ? `, ${todo}` : '')}>
      <span className="outlook-name">
        <strong>{full ? name : short}</strong>
        <span>{t('Niveau', 'Level')} {rank(d.mastery)}/5 · <b>{percent(d.mastery)}</b></span>
      </span>
      <Dial value={d.mastery} icon={icon} />
      <span className="outlook-state">{first ? todo : level(d.mastery)}<Icon name="arrow" /></span>
      {full && <span className="between soft"><span>{t(`${d.seen} sur ${d.total} vues`, `${d.seen} of ${d.total} seen`)}</span><span>{percent(d.weight)} {t("de l'examen", 'of the exam')}</span></span>}
    </button>
  )
}

/** Le nom d'un domaine dans une liste de résultats, avec sa couleur et son icône. */
export function DomainName({ n }: { n: number }) {
  return <strong className="tone" data-domain={n}><Icon name={domain(n).icon} />{domain(n).name}</strong>
}
