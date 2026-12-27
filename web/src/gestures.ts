import { useEffect, useRef, type RefObject } from 'react'

type Drag = {
  axis: 'x' | 'y'
  /** Le geste peut-il commencer ici ? */
  start?: (target: Element) => boolean
  /** Distance suivie, en pixels. Rendre `false` laisse le geste au navigateur. */
  move: (distance: number) => void | false
  /** Doigt levé : la distance, et si le geste compte (assez long, ou assez vif). */
  end: (distance: number, enough: boolean) => void
}

// Les bords de l'écran appartiennent au téléphone : il s'en sert pour revenir en arrière.
const EDGE = 28

/** Suit un doigt sur un seul axe. Un geste double toujours un bouton : il n'est jamais le seul moyen. */
export function useDrag(ref: RefObject<HTMLElement | null>, drag: Drag, on = true) {
  const latest = useRef(drag)
  useEffect(() => { latest.current = drag })
  const { axis } = drag
  useEffect(() => {
    const el = ref.current
    if (!el || !on) return
    let from: { x: number; y: number; at: number } | null = null
    let held = false
    let distance = 0
    const stop = (enough: boolean) => {
      if (held) latest.current.end(distance, enough)
      from = null
      held = false
      distance = 0
    }
    const start = (e: TouchEvent) => {
      if (held) return stop(false)
      const { clientX: x, clientY: y } = e.touches[0]!
      const target = e.target as Element
      const free = e.touches.length === 1 && !target.closest('input, textarea') && (axis === 'y' || (x > EDGE && x < innerWidth - EDGE)) && (latest.current.start?.(target) ?? true)
      from = free ? { x, y, at: e.timeStamp } : null
    }
    const move = (e: TouchEvent) => {
      if (!from) return
      if (e.touches.length > 1) return stop(false)
      const dx = e.touches[0]!.clientX - from.x
      const dy = e.touches[0]!.clientY - from.y
      const [along, across] = axis === 'x' ? [dx, dy] : [dy, dx]
      if (!held) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
        // Le premier mouvement décide : défiler, ou suivre le doigt.
        if (Math.abs(along) < 1.5 * Math.abs(across) || !e.cancelable || latest.current.move(along) === false) { from = null; return }
        held = true
      }
      e.preventDefault()
      distance = along
      latest.current.move(along)
    }
    const end = (e: TouchEvent) => {
      const speed = from ? Math.abs(distance) / Math.max(1, e.timeStamp - from.at) : 0
      stop(Math.abs(distance) > 90 || (Math.abs(distance) > 36 && speed > 0.45))
    }
    const cancel = () => stop(false)
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchmove', move, { passive: false })
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', cancel)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', cancel)
    }
  }, [ref, axis, on])
}
