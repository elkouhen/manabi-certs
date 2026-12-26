import { createClient } from '@supabase/supabase-js'
import { lang, t, type Lang } from './lang'

// Google revient avec l'erreur dans l'adresse : on la lit, puis on nettoie l'adresse.
const returned = new URLSearchParams(location.hash.slice(1) || location.search)
export const authError = returned.has('error')
  ? `${returned.get('error')} ${returned.get('error_description') ?? ''}`
  : null
if (authError) history.replaceState(null, '', location.pathname)

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)

export const DOMAINS: Record<number, { short: string; name: string }> = {
  1: { short: 'Architecture', name: t('Architecture conçue pour le cloud', 'Architecture designed for the cloud') },
  2: { short: t('Sécurité', 'Security'), name: t('Sécurité, conformité et gouvernance', 'Security, compliance and governance') },
  3: { short: t('Coûts', 'Cost'), name: t('Optimisation des coûts', 'Cost optimization') },
  4: { short: t('Résilience', 'Resilience'), name: t('Résilience, migration et continuité', 'Resilience, migration and continuity') },
  5: { short: t('Opérations', 'Operations'), name: t('Excellence opérationnelle et automatisation', 'Operational excellence and automation') },
}

export type Domain = { domain: number; weight: number; total: number; seen: number; mastery: number }
export type Dashboard = {
  readiness: number
  domains: Domain[]
  streak: number
  due: number
  /** Révisions prévues sur sept jours, retards compris dans le premier. */
  forecast: number[]
  today: { answers: number; correct: number }
  exam_date: string | null
  plan: Plan
  /** Services que l'élève a marqués « à retravailler ». */
  marked: { id: string; name: string }[]
}
/** Le programme du jour. */
export type Plan = { cards: number; questions: number; next: Step | null; done: number; total: number }
export type Card = { id: string; topic: string; name: string; kind: 'question' | 'number' | 'architecture'; front: string; back: string[] }
export type Access = { admin: boolean; suspended: boolean }
export type Step = {
  stage: 'read' | 'memorize' | 'train'; read: boolean; known: number; cards: number; id: string; name: string; total: number; right: number; goal: number; state: 'new' | 'started' | 'done' | 'review' }
export type LearningPath = { chapters: { name: string; steps: Step[] }[]; exam_date: string | null }
export type Option = { id: string; text: string; ok?: boolean; why?: string }
export type Question = {
  id: string
  domain: number
  stem: string
  options: Option[]
  pick: number
  topic?: string
  takeaway?: string
  doc?: string
  clues?: string[]
  twist?: string
  topics?: { id: string; name: string }[]
}
export type Topic = { id: string; name: string; group: string; keywords: string; total: number; right: number; missed: number; marked: boolean }
export type TopicDetail = {
  /** Services voisins dans l'ordre du parcours, absents aux deux bouts. */
  previous: { id: string; name: string } | null
  next: { id: string; name: string } | null
  id: string
  name: string
  marked: boolean
  questions: { id: string; stem: string; state: 'missed' | 'new' | 'right' }[]
  faq: { intro: string; doc: string; aws_faqs: { name: string; url: string }[]; architectures: { name: string; flow: string[]; what: string; doc: string }[]; numbers: { value: string; what: string }[]; objects: { group: string; name: string; what: string; more?: string; doc?: string }[]; items: { part: 'comprendre' | 'choisir' | 'assembler' | 'retenir'; q: string; a: string }[] }
}
export type ExamSummary = {
  id: string
  started_at: string
  deadline: string
  submitted_at: string | null
  answered: number
  total: number
  score: number | null
  passed: boolean | null
  by_domain: { domain: number; correct: number; total: number }[] | null
}
export type Exam = ExamSummary & {
  answers: Record<string, string[]>
  flagged: string[]
  seconds_left: number
  questions: Question[]
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

export function localDay(date = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

export async function api<T>(path: string, method = 'GET', body?: unknown, day = localDay()): Promise<T> {
  const { data } = await supabase.auth.getSession()
  let response: Response
  try {
    response = await fetch(`/api/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${data.session?.access_token ?? ''}`,
        'x-today': day,
        'x-lang': lang,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(t('Pas de connexion. Vérifie ton réseau, puis réessaie.', 'No connection. Check your network, then try again.'), 0)
  }
  // Espaces insécables du français : jamais de « : » ou de « ? » seul en début de ligne.
  const tidy = (text: string) => (lang === 'fr' ? text.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : text)
  const json = await response.text().then((text) => JSON.parse(tidy(text))).catch(() => null)
  if (response.status === 401) await supabase.auth.signOut({ scope: 'local' })
  if (!response.ok) throw new ApiError(json?.error ?? t('Le serveur ne répond pas. Réessaie dans un instant.', 'The server is not responding. Try again in a moment.'), response.status)
  return json as T
}

// Réponses en attente : gardées sur l'appareil jusqu'à confirmation du serveur.
// L'identifiant est créé ici, donc un renvoi n'est jamais compté deux fois.
type Pending = { user: string; day: string; id: string } & (
  | { path?: undefined; question_id: string; selected: string[]; mode: string }
  | { path: 'learning'; item: string; known: boolean })
const KEY = 'eclaircie.pending'
const readPending = (): Pending[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}
const writePending = (list: Pending[]) => localStorage.setItem(KEY, JSON.stringify(list))

let flushing: Promise<void> | null = null
export function flushAnswers(): Promise<void> {
  flushing ??= (async () => {
    const { data } = await supabase.auth.getSession()
    const user = data.session?.user.id
    for (;;) {
      const next = readPending().find((p) => p.user === user)
      if (!next) return
      const { user: _, day, path = 'answers', ...body } = next
      try {
        await api(path, 'POST', body, day)
      } catch (e) {
        // Refus définitif : inutile d'insister. Sinon, on réessaiera plus tard.
        if (!(e instanceof ApiError) || ![400, 404, 422].includes(e.status)) return
      }
      writePending(readPending().filter((p) => p.id !== next.id))
    }
  })().finally(() => (flushing = null))
  return flushing
}

export async function recordAnswer(question_id: string, selected: string[], mode: string) {
  const { data } = await supabase.auth.getSession()
  if (!data.session) return
  const entry: Pending = { user: data.session.user.id, day: localDay(), id: crypto.randomUUID(), question_id, selected, mode }
  writePending([...readPending(), entry])
  await flushAnswers()
  if (readPending().some((p) => p.id === entry.id)) await flushAnswers()
}
/** Une carte retournée, ou une lecture finie. Même file d'attente que les réponses. */
export async function recordLearning(item: string, known: boolean) {
  const { data } = await supabase.auth.getSession()
  if (!data.session) return
  writePending([...readPending(), { user: data.session.user.id, day: localDay(), id: crypto.randomUUID(), path: 'learning', item, known }])
  await flushAnswers()
}
export const pendingCount = () => readPending().length

// Session en cours, gardée sur l'appareil pour la reprendre dans la journée.
export type Saved = { user: string; day: string; lang?: Lang; query: string; back: string; questions: Question[]; answers: string[][] }
const SAVED = 'eclaircie.session'
export function savedSession(user: string): Saved | null {
  try {
    const s: Saved | null = JSON.parse(localStorage.getItem(SAVED) ?? 'null')
    return s && s.user === user && s.day === localDay() ? s : null
  } catch {
    return null
  }
}
export function saveSession(s: Omit<Saved, 'day' | 'lang'> | null) {
  try {
    if (s) localStorage.setItem(SAVED, JSON.stringify({ ...s, day: localDay(), lang }))
    else localStorage.removeItem(SAVED)
  } catch { /* stockage plein : la reprise est un confort, pas une nécessité */ }
}
