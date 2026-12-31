import type { Plan, Step } from './api'
import { sheet } from './certs'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { t } from './lang'

export const STAGES: Record<Step['stage'], { name: string; to: (id: string) => string; minutes: number }> = {
  read: { name: t("Lire l'essentiel", 'Read the essentials'), to: (id) => `parcours/${id}`, minutes: 10 },
  memorize: { name: t('Mémoriser', 'Memorize'), to: (id) => `cartes/${id}`, minutes: 5 },
  train: { name: t("S'entraîner", 'Practice'), to: (id) => `session/parcours/${id}`, minutes: 15 },
}
export const CARD_MINUTES = 0.5
export const QUESTION_MINUTES = 1.5
export const about = (minutes: number) => `${t('environ', 'about')} ${Math.max(5, 5 * Math.round(minutes / 5))} min`

/** La prochaine chose à faire : réviser d'abord, puis avancer dans le parcours. */
export function nextMove(plan: Plan): { to: string; label: string; note: string } {
  if (plan.cards) return { to: 'cartes/jour', label: t(`Réviser ${plural(plan.cards, 'carte')}`, `Review ${plural(plan.cards, 'card')}`), note: about(plan.cards * CARD_MINUTES) }
  if (plan.questions) return { to: 'session/revision', label: `${t('Réviser', 'Review')} ${plural(plan.questions, 'question')}`, note: about(plan.questions * QUESTION_MINUTES) }
  if (!plan.next && sheet().noExam) return { to: 'session', label: t('Session mélangée', 'Mixed session'), note: t('10 questions de tous les sujets', '10 questions from every topic') }
  if (!plan.next) return { to: 'examen', label: t('Passer un examen blanc', 'Take a practice exam'), note: '' }
  const stage = STAGES[plan.next.stage]
  return { to: stage.to(plan.next.id), label: stage.name, note: `${plan.next.name}, ${about(stage.minutes)}` }
}

type Props = { go: (to: string) => void; again: () => void }

/** Fin d'une activité : un seul bouton pour la suite, et une sortie. `again` relance la même adresse. */
export function NextUp({ plan, go, again }: Props & { plan: Plan | null }) {
  const move = plan && nextMove(plan)
  return (
    <section className="next-up">
      {move && (
        <button className="primary" onClick={() => (location.hash === `#/${move.to}` ? again() : go(move.to))}>
          <span>{move.label}{move.note && <small>{move.note}</small>}</span><Icon name="arrow" />
        </button>
      )}
      <button className="link" onClick={() => go('')}>{t("C'est tout pour aujourd'hui", "That's all for today")}</button>
    </section>
  )
}

/** Une série vide : tout est à jour, la suite est proposée. */
export function UpToDate({ note, ...props }: Props & { note: string }) {
  const { data } = useLoad<Plan>('today')
  return <main className="page"><h1>{t('Rien à revoir', 'Nothing to review')}</h1><p className="lead">{note}</p><NextUp plan={data} {...props} /></main>
}
