import { useState } from 'react'
import { api, type Question } from './api'
import { Icon } from './Icon'

type Props = {
  question: Question
  selected: string[]
  onSelect: (ids: string[]) => void
  /** Affiche la correction et bloque la saisie. */
  revealed: boolean
}

export function QuestionCard({ question: q, selected, onSelect, revealed }: Props) {
  const several = q.pick > 1
  function toggle(id: string) {
    if (!several) return onSelect([id])
    if (selected.includes(id)) return onSelect(selected.filter((s) => s !== id))
    if (selected.length < q.pick) onSelect([...selected, id])
  }
  return (
    <article className="question">
      <p className="stem" lang="en">{q.stem}</p>
      <fieldset disabled={revealed}>
        <legend>{several ? `Choisis ${q.pick} réponses` : 'Choisis une réponse'}</legend>
        {q.options.map((o) => {
          const chosen = selected.includes(o.id)
          const state = !revealed ? '' : o.ok ? 'right' : chosen ? 'wrong' : 'other'
          return (
            <label key={o.id} className={`option ${state}`}>
              <input type={several ? 'checkbox' : 'radio'} name={q.id} checked={chosen} onChange={() => toggle(o.id)} />
              <span className="option-body">
                <span lang="en">{o.text}</span>
                {revealed && (
                  <span className="why">
                    <b>{o.ok ? (chosen ? 'Bien vu. ' : 'Bonne réponse. ') : chosen ? 'Ton choix, incorrect. ' : ''}</b>
                    {o.why}
                  </span>
                )}
              </span>
              {state === 'right' && <Icon name="check" />}
              {state === 'wrong' && <Icon name="close" />}
            </label>
          )
        })}
      </fieldset>
      {revealed && (
        <section className="takeaway tile lilac">
          <h2>À retenir</h2>
          <p>{q.takeaway}</p>
          <a href={q.doc} target="_blank" rel="noreferrer">Lire la documentation AWS</a>
          <Report id={q.id} />
        </section>
      )}
    </article>
  )
}

function Report({ id }: { id: string }) {
  const [state, setState] = useState<'closed' | 'open' | 'sent'>('closed')
  const [error, setError] = useState<string | null>(null)
  if (state === 'sent') return <p role="status">Merci, c'est signalé.</p>
  if (state === 'closed') return <button className="link" onClick={() => setState('open')}>Signaler une erreur</button>
  return (
    <form onSubmit={(e) => {
      e.preventDefault()
      const message = String(new FormData(e.currentTarget).get('message'))
      api('reports', 'POST', { question_id: id, message }).then(() => setState('sent'), (err: Error) => setError(err.message))
    }}>
      <label className="field">Qu'est-ce qui ne va pas ?
        <textarea name="message" rows={3} maxLength={2000} required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="secondary">Signaler</button>
    </form>
  )
}
