import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Icon } from './Icon'
import { Maru } from './Ring'
import { useWash } from './theme'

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

/** Tête d'une page qui parle d'une chose mesurée : `value` (0 à 100) ferme le cercle, `from` son point de départ. Sans mesure, pas de cercle. */
export function Head({ value, from, title, back, turn, children }: { value?: number; from?: number; title: string; back?: { to: string; label: string }; turn?: ReactNode; children?: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useWash()
  return (<>
    <header className="head wash">
      {back && <a className="back" data-nav="up" href={`#/${back.to}`}>{back.label}</a>}
      {turn}
      <div><h1 ref={heading}>{title}</h1>{children}</div>
      {value !== undefined && <Maru value={value} from={from} />}
    </header>
    {back && <Compact title={title} back={back} turn={turn} under={heading} />}
  </>)
}

/** Le titre une fois passé en haut de l'écran : le retour reste à portée du pouce. Mobile seulement. */
export function Compact({ title, back, turn, under }: { title: string; back: { to: string; label: string }; turn?: ReactNode; under: RefObject<HTMLElement | null> }) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setShown(!e!.isIntersecting && e!.boundingClientRect.top < 100), { rootMargin: '-44px 0px 0px' })
    seen.observe(under.current!)
    return () => seen.disconnect()
  }, [under])
  return (
    <div className="compact" data-shown={shown || undefined}>
      <a className="back" data-nav="up" href={`#/${back.to}`} aria-label={back.label} />
      <span aria-hidden="true">{title}</span>
      {turn}
    </div>
  )
}
