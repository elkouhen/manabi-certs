import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api'
import { t } from './lang'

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

/** Demander plus de détails sur un élément : une case cochée tant que la demande attend. */
export function WantMore({ topic, label }: { topic: string; label: string }) {
  const store = useWanted()
  // Ce qui vient d'être choisi, le temps que le serveur réponde.
  const [chosen, setChosen] = useState<boolean | null>(null)
  const [failed, setFailed] = useState(false)
  if (!store) return null
  const on = store.list.some((w) => w.topic === topic && w.label === label)
  const name = failed ? t('Échec, réessayer', 'Failed, try again') : t('Manque de détails', 'Needs more detail')
  function change() {
    if (chosen !== null) return
    setChosen(!on)
    setFailed(false)
    store!.toggle(topic, label).catch(() => setFailed(true)).finally(() => setChosen(null))
  }
  return (
    <label className={failed ? 'want bad' : 'want'}>
      <input type="checkbox" checked={chosen ?? on} aria-label={t(`${name} : ${label}`, `${name}: ${label}`)} onChange={change} />
      {name}
    </label>
  )
}

/** Console : tout ce qui attend d'être mieux documenté. */
export function WantedList() {
  const store = useWanted()
  if (!store) return null
  return (
    <section>
      <h2 className="between"><span>{t('À mieux documenter', 'Needs more detail')}</span>{store.list.length > 0 && <span>{store.list.length}</span>}</h2>
      {!store.list.length ? <p className="lead">{t("Dans la FAQ, coche « Manque de détails » sous un élément.", "In the FAQ, tick “Needs more detail” under an item.")}</p> : (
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
