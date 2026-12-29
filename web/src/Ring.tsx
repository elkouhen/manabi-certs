import { useEffect, useId, useState, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { t } from './lang'

const clamp = (value: number) => Math.min(100, Math.max(0, value))
// Le pinceau : un trait plein, puis des poils qui s'en écartent. [décalage, rayon, épaisseur, longueur, angle, opacité]
const HAIRS = [[0, 100, 17, 1, 0, 1], [1.5, 108, 5, 0.93, 3, 0.9], [-1.5, 91, 4, 0.98, -2, 0.85], [1, 112, 1.6, 0.8, 9, 0.7], [0, 87, 1.4, 0.99, 2, 0.6]] as const

/** Part montrée : `from` d'abord, puis `value`, pour que le trait avance sous les yeux. */
function useGrowth(value: number, from: number) {
  const [shown, setShown] = useState(clamp(from))
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(clamp(value)))
    return () => cancelAnimationFrame(frame)
  }, [value])
  return shown
}

/** Le cercle se ferme à mesure que l'élève apprend. `from` : la part d'où il part. Le chiffre est toujours écrit à côté.
 *  `brush` : tracé au pinceau, pour le logo seulement. */
export function Maru({ value, from = value, brush, children }: { value: number; from?: number; brush?: boolean; children?: ReactNode }) {
  const shown = useGrowth(value, from)
  return (
    <span className="maru">
      <svg viewBox="0 0 260 260" aria-hidden="true">
        {brush ? <Brush shown={shown} /> : <>
          <circle className="rest" cx="130" cy="130" r="100" />
          <g><circle className="net" cx="130" cy="130" r="100" pathLength="100" strokeDasharray={`${shown} 200`} transform="rotate(-90 130 130)" /></g>
          {shown > 0 && shown < 100 && <path className="tip" d="M130 20v20" style={{ rotate: `${shown * 3.6}deg` }} />}
        </>}
      </svg>
      {children}
    </span>
  )
}

function Brush({ shown }: { shown: number }) {
  const brush = `brush${useId().replace(/\W/g, '')}`
  // Un tout petit trait se pose du bout du pinceau, sans poils : à pleine largeur, il ferait une tache.
  const press = Math.min(1, 0.3 + shown / 12)
  return (<>
    <filter id={brush} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
      <feDisplacementMap in="SourceGraphic" scale="7" />
    </filter>
    <circle className="rest" cx="130" cy="130" r="100" filter={`url(#${brush})`} />
    <g filter={`url(#${brush})`} opacity={shown ? 1 : 0}>
      {HAIRS.slice(0, shown < 6 ? 1 : HAIRS.length).map(([off, r, width, length, turn, opacity]) => (
        <circle key={r} cx={130 + off} cy={130 - off} r={r} pathLength="100" strokeWidth={width * press} opacity={opacity}
          strokeDasharray={`${shown * length} 200`} transform={`rotate(${turn - 94} 130 130)`} />
      ))}
    </g>
  </>)
}

/** Le cercle d'un domaine, avec son icône. Sa couleur vient de `data-domain`, posé plus haut. */
export function Dial({ value, icon }: { value: number; icon: IconName }) {
  const shown = clamp(value)
  return (
    <span className="dial" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <circle className="rest" cx="32" cy="32" r="28" />
        {shown > 0 && <circle cx="32" cy="32" r="28" pathLength="100" strokeDasharray={`${shown} 200`} transform="rotate(-90 32 32)" />}
        {shown > 0 && shown < 100 && <path className="tip" d="M32 0.5v7" style={{ rotate: `${shown * 3.6}deg` }} />}
      </svg>
      <Icon name={icon} />
    </span>
  )
}

/** Le même cercle, petit : un service, un domaine ou un jour dans une liste. */
export function Ring({ value, from = value }: { value: number; from?: number }) {
  const part = useGrowth(value, from)
  return (
    <svg className={part === 100 ? 'ring full' : 'ring'} viewBox="0 0 28 28" aria-hidden="true">
      <circle className="rest" cx="14" cy="14" r="11" />
      {part === 100 && <path d="M8.5 14.5l3.8 3.8 7.2-8" />}
      {part > 0 && <circle cx="14" cy="14" r="11" pathLength="100" strokeDasharray={`${part} 200`} transform="rotate(-90 14 14)" />}
    </svg>
  )
}

export const LEVELS = [
  { from: 80, name: t('Acquis', 'Mastered') },
  { from: 55, name: t('Solide', 'Solid') },
  { from: 30, name: t('En progrès', 'Getting there') },
  { from: 10, name: t('Commencé', 'Started') },
  { from: 0, name: t('Tout début', 'Just starting') },
]
/** Un mot pour la part maîtrisée d'un domaine. */
export const level = (mastery: number) => LEVELS.find((l) => mastery >= l.from)!.name

/** Le même niveau en chiffre, de 1 à 5. */
export const rank = (mastery: number) => LEVELS.length - LEVELS.findIndex((l) => mastery >= l.from)

/** Un mot pour la préparation à l'examen. */
export function readyTitle(readiness: number) {
  if (readiness >= 100) return t('Tout est acquis', 'All mastered')
  if (readiness >= 90) return t('Presque prêt', 'Almost ready')
  if (readiness >= 70) return t("C'est solide", 'Looking solid')
  if (readiness >= 40) return t('Ça prend forme', 'Taking shape')
  if (readiness >= 10) return t("C'est bien parti", 'Off to a good start')
  return t('On commence', "Let's begin")
}
