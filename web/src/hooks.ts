import { useCallback, useEffect, useState } from 'react'
import { api, flushAnswers } from './api'

export function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const load = useCallback(() => {
    setError(null)
    // Les réponses en cours d'envoi d'abord, pour des chiffres à jour (4 s au plus).
    const sent = Promise.race([flushAnswers(), new Promise((r) => setTimeout(r, 4000))])
    sent.then(() => api<T>(path)).then(setData, (e: Error) => setError(e.message))
  }, [path])
  useEffect(load, [load])
  return { data, error, reload: load }
}

export function useRoute(): [string, (to: string) => void] {
  const read = () => location.hash.replace(/^#\/?/, '')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const change = () => {
      setRoute(read())
      scrollTo(0, 0)
    }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  return [route, (to) => (location.hash = `/${to}`)]
}

export const daysUntil = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  const now = new Date()
  const target = Date.UTC(y!, m! - 1, d!)
  return Math.round((target - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000)
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`
