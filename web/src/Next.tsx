import type { Plan, Step } from './api'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'

export const STAGES: Record<Step['stage'], { name: string; to: (id: string) => string; minutes: number }> = {
  read: { name: "Lire l'essentiel", to: (id) => `parcours/${id}`, minutes: 10 },
  memorize: { name: 'Mémoriser', to: (id) => `cartes/${id}`, minutes: 5 },
  train: { name: "S'entraîner", to: (id) => `session/parcours/${id}`, minutes: 15 },
}

/** La prochaine chose à faire : réviser d'abord, puis avancer dans le parcours. */
export function nextMove(plan: Plan): { to: string; label: string } {
  if (plan.cards) return { to: 'cartes/jour', label: `Réviser ${plural(plan.cards, 'carte')}` }
  if (plan.questions) return { to: 'session/revision', label: `Réviser ${plural(plan.questions, 'question')}` }
  if (!plan.next) return { to: 'examen', label: 'Passer un examen blanc' }
  const stage = STAGES[plan.next.stage]
  return { to: stage.to(plan.next.id), label: stage.name }
}

/** Fin d'une activité : un seul bouton pour la suite, et une sortie. `again` relance la même adresse. */
export function NextUp({ go, again }: { go: (to: string) => void; again: () => void }) {
  const { data } = useLoad<Plan>('today')
  const move = data && nextMove(data)
  const about = data?.next && !data.cards && !data.questions ? data.next.name : null
  return (
    <section className="next-up">
      {move && (
        <button className="primary" onClick={() => (location.hash === `#/${move.to}` ? again() : go(move.to))}>
          <span>{move.label}{about && <small>{about}</small>}</span><Icon name="arrow" />
        </button>
      )}
      <button className="secondary" onClick={() => go('')}>C'est tout pour aujourd'hui</button>
    </section>
  )
}
