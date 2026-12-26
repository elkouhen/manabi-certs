import type { ReactNode } from 'react'
import { Icon } from './Icon'
import { Sky } from './Sky'

/** Part acquise, de 0 à 100. Le chiffre est toujours écrit à côté : la jauge est muette. */
export function Meter({ value }: { value: number }) {
  return <span className="meter" aria-hidden="true"><i style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></span>
}

/** Une note sur 1000, avec le seuil de réussite. L'échelle AWS commence à 100. */
export function Scale({ score, passed }: { score: number; passed: boolean }) {
  return <span className={`scale ${passed ? 'passed' : ''}`} aria-hidden="true"><i style={{ width: `${(score - 100) / 9}%` }} /></span>
}

/** Ligne qui mène ailleurs. Seule, elle porte sa surface ; dans une liste, c'est la liste qui la porte. */
export function LinkRow({ to, title, note, children, alone }: { to: string; title: ReactNode; note?: ReactNode; children?: ReactNode; alone?: boolean }) {
  return (
    <a className={`topic ${alone ? 'row' : ''}`} href={`#/${to}`}>
      <span><strong>{title}</strong>{children}{note && <span className="soft">{note}</span>}</span>
      <Icon name="arrow" />
    </a>
  )
}

/** Tête d'une page qui parle d'une chose mesurée : `clear` (0 à 100) règle le ciel, `from` son point de départ. */
export function Horizon({ clear, from, title, back, turn, children }: { clear: number; from?: number; title: string; back?: { to: string; label: string }; turn?: ReactNode; children?: ReactNode }) {
  return (
    <header className="horizon">
      <Sky clear={clear} from={from} />
      {back && <a className="back" href={`#/${back.to}`}>{back.label}</a>}
      {turn}
      <div><h1>{title}</h1>{children}</div>
    </header>
  )
}
