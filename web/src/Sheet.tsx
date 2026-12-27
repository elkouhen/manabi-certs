import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { useDrag } from './gestures'
import { openLayer } from './nav'

/** Feuille posée sur la page, ouverte tant qu'elle est affichée. Elle se ferme par son bouton, Échap, le retour du
    téléphone, un appui à côté, ou en la tirant vers le bas. */
export function Sheet({ label, onClose, box: given, children }: { label: string; onClose: () => void; box?: RefObject<HTMLDialogElement | null>; children: ReactNode }) {
  const own = useRef<HTMLDialogElement>(null)
  const box = given ?? own
  const closed = useRef(onClose)
  useEffect(() => { closed.current = onClose })
  useEffect(() => {
    const el = box.current!
    if (!el.open) el.showModal()
    return openLayer(() => { el.close(); closed.current() })
  }, [box])
  const put = (y: number) => { box.current!.style.translate = y ? `0 ${y}px` : '' }
  useDrag(box, {
    axis: 'y',
    // Au milieu d'un texte, tirer vers le bas remonte le texte. Sur grand écran, la feuille est au centre.
    start: (target) => !matchMedia('(min-width: 60rem)').matches && (box.current!.scrollTop <= 0 || !!target.closest('.grab')),
    move: (y) => { if (y <= 0 && !box.current!.dataset.drag) return false; box.current!.dataset.drag = ''; put(Math.max(0, y)) },
    end: (y, enough) => {
      const el = box.current!
      delete el.dataset.drag
      if (!enough || y < 0) return put(0)
      put(el.offsetHeight)
      setTimeout(() => el.close(), 160)
    },
  })
  return (
    <dialog ref={box} className="sheet" aria-label={label} onClose={onClose} onClick={(e) => {
      if (e.target !== e.currentTarget) return
      const { top, bottom, left, right } = e.currentTarget.getBoundingClientRect()
      if (e.clientY < top || e.clientY > bottom || e.clientX < left || e.clientX > right) e.currentTarget.close()
    }}>
      <div className="grab" aria-hidden="true" />
      {children}
    </dialog>
  )
}
