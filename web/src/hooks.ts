import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { api, flushAnswers, localDay } from './api'
import { active } from './certs'
import { t } from './lang'

// Dernière version connue des pages de lecture : elles s'affichent tout de suite, puis se mettent à jour.
// Jamais une session, un examen ou l'administration.
const seen = new Map<string, unknown>()
const reusable = (path: string) => /^(dashboard|topics|faq|path|topics\/[^?]+)$/.test(path)
/** À la connexion ou à la déconnexion : rien ne passe d'un compte à l'autre. */
export const forget = () => seen.clear()

/** Sans précision, pour la certification à l'écran. */
export function useLoad<T>(path: string, fresh = false, cert = active()) {
  const key = `${cert}:${path}`
  const [data, setData] = useState<T | null>(() => (fresh ? null : ((seen.get(key) as T | undefined) ?? null)))
  const [error, setError] = useState<string | null>(null)
  const load = useCallback(() => {
    setError(null)
    // Les réponses en cours d'envoi d'abord, pour des chiffres à jour (4 s au plus).
    const sent = Promise.race([flushAnswers(), new Promise((r) => setTimeout(r, 4000))])
    sent.then(() => api<T>(path, 'GET', undefined, localDay(), cert)).then((next) => {
      if (reusable(path)) seen.set(key, next)
      setData(next)
    }, (e: Error) => setError(e.message))
  }, [path, key, cert])
  useEffect(load, [load])
  return { data, error, reload: load }
}

const read = () => location.hash.replace(/^#\/?/, '')
let route = read()
const watchers = new Set<() => void>()
const watch = (fn: () => void) => { watchers.add(fn); return () => void watchers.delete(fn) }
/** Une page se fond dans la suivante, là où le navigateur sait le faire et si le système ne demande pas moins d'animations. */
addEventListener('hashchange', () => {
  const change = () => {
    route = read()
    flushSync(() => watchers.forEach((fn) => fn()))
    scrollTo(0, 0)
  }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  // Une page qui en chasse une autre en plein fondu l'interrompt : ce n'est pas une erreur.
  document.startViewTransition(change).ready.catch(() => {})
})
export function useRoute(): [string, (to: string) => void] {
  return [useSyncExternalStore(watch, () => route), (to) => (location.hash = `/${to}`)]
}

export const daysUntil = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  const now = new Date()
  const target = Date.UTC(y!, m! - 1, d!)
  return Math.round((target - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000)
}

/** « 3 étapes validées sur 31 », « 3 of 31 steps passed ». */
export const outOf = (n: number, total: number, one: string, many: string, english: string) =>
  t(`${plural(n, one, many)} sur ${total}`, `${n} of ${total} ${english}`)

/** Zéro est au singulier en français, au pluriel en anglais. */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${t(n > 1, n !== 1) ? many : one}`
