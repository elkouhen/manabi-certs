import { DOMAINS, type Domain } from './api'

// Un nuage par domaine : plus le domaine est maîtrisé, plus le nuage rétrécit et s'efface.
const SPOTS = [
  { x: 27, y: 42 },
  { x: 73, y: 38 },
  { x: 20, y: 72 },
  { x: 79, y: 68 },
  { x: 49, y: 80 },
]

export function Sky({ domains, readiness, onPick }: { domains: Domain[]; readiness: number; onPick?: (d: number) => void }) {
  return (
    <div className="sky" style={{ '--clear': `${readiness}%` } as React.CSSProperties}>
      <div className="stars" aria-hidden="true" />
      <div className="sun" aria-hidden="true" />
      {domains.map((d, i) => {
        const fog = 1 - d.mastery / 100
        const spot = SPOTS[i]!
        const style = {
          left: `${spot.x}%`,
          top: `${spot.y}%`,
          '--size': 0.72 + 0.28 * fog + (d.weight - 20) / 90,
          '--fog': 0.35 + 0.65 * fog,
          '--delay': `${-i * 3.7}s`,
        } as React.CSSProperties
        const name = DOMAINS[d.domain]!.short
        const body = (
          <>
            <svg viewBox="0 0 160 84" aria-hidden="true"><path d="M38 80a28 28 0 0 1-3-56A40 40 0 0 1 110 18a31 31 0 0 1 12 62Z" /></svg>
            <span>{name}</span>
          </>
        )
        return onPick ? (
          <button key={d.domain} className="cloud" style={style} onClick={() => onPick(d.domain)}
            aria-label={`S'entraîner : ${name}, ${d.mastery} % maîtrisé`}>
            {body}
          </button>
        ) : (
          <div key={d.domain} className="cloud" style={style} aria-hidden="true">{body}</div>
        )
      })}
    </div>
  )
}

export function forecast(readiness: number) {
  if (readiness >= 90) return 'Grand beau temps'
  if (readiness >= 70) return 'Belles éclaircies'
  if (readiness >= 40) return 'Ciel variable'
  if (readiness >= 10) return 'Premières éclaircies'
  return 'Ciel couvert'
}
