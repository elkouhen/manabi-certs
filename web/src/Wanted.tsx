import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api'
import { Icon } from './Icon'

/** Un élément de la FAQ à mieux documenter. */
export type Wanted = { id: number; topic: string; label: string; name: string | null }
type Store = { list: Wanted[]; toggle: (topic: string, label: string) => Promise<void> }

// Vide pour tout autre compte que l'administrateur : aucun bouton ne s'affiche.
const Context = createContext<Store | null>(null)
export const useWanted = () => useContext(Context)

export function WantedProvider({ admin, children }: { admin: boolean; children: React.ReactNode }) {
  const [list, setList] = useState<Wanted[] | null>(null)
  const load = useCallback(() => api<Wanted[]>('admin/details').then(setList, () => {}), [])
  useEffect(() => {
    if (admin) void load()
    else setList(null)
  }, [admin, load])
  const toggle = async (topic: string, label: string) => {
    const old = list?.find((w) => w.topic === topic && w.label === label)
    await (old ? api(`admin/details/${old.id}`, 'DELETE') : api('admin/details', 'POST', { topic, label }))
    await load()
  }
  return <Context value={list && { list, toggle }}>{children}</Context>
}

/** Demander plus de détails sur un élément. `text` : bouton avec son libellé, sinon un drapeau. */
export function WantMore({ topic, label, text }: { topic: string; label: string; text?: boolean }) {
  const store = useWanted()
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  if (!store) return null
  const on = store.list.some((w) => w.topic === topic && w.label === label)
  const name = state === 'failed' ? 'Échec, réessayer' : on ? 'Détails demandés' : 'Demander plus de détails'
  return (
    <button className={`want ${text ? 'mini' : ''} ${state === 'failed' ? 'bad' : ''}`} aria-pressed={on} disabled={state === 'busy'}
      aria-label={text ? undefined : `${name} : ${label}`} title={name}
      onClick={() => { setState('busy'); store.toggle(topic, label).then(() => setState('idle'), () => setState('failed')) }}>
      <Icon name="flag" />{text && name}
    </button>
  )
}

/** Console : tout ce qui attend d'être mieux documenté. */
export function WantedList() {
  const store = useWanted()
  if (!store) return null
  return (
    <section>
      <h2 className="between"><span>À mieux documenter</span>{store.list.length > 0 && <span>{store.list.length}</span>}</h2>
      {!store.list.length ? <p className="lead">Dans la FAQ, touche le drapeau d'un élément pour demander plus de détails.</p> : (
        <ul className="tile list">
          {store.list.map((w) => (
            <li key={w.id} className="wanted">
              <span><a href={`#/faq/${w.topic}`}>{w.label}</a><span className="soft">{w.name}</span></span>
              <WantMore topic={w.topic} label={w.label} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
