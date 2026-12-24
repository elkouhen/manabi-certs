import { useEffect, useRef, useState } from 'react'
import { api, type Question, type TopicDetail } from './api'
import { useLoad } from './hooks'
import { Icon } from './Icon'
import { FaqList } from './Topics'

type Props = {
  question: Question
  selected: string[]
  onSelect: (ids: string[]) => void
  /** Affiche la correction et bloque la saisie. */
  revealed: boolean
}

export function QuestionCard({ question: q, selected, onSelect, revealed }: Props) {
  const several = q.pick > 1
  const [tooMany, setTooMany] = useState(false)
  const clues = revealed ? (q.clues ?? []) : []
  function toggle(id: string) {
    if (!several) return onSelect([id])
    const already = selected.includes(id)
    const full = !already && selected.length >= q.pick
    setTooMany(full)
    if (!full) onSelect(already ? selected.filter((s) => s !== id) : [...selected, id])
  }
  return (
    <article className="question">
      <p className="stem" lang="en">{highlight(q.stem, clues)}</p>
      {clues.length > 0 && <p className="hint clue-note"><mark>Surligné</mark> : ce qui désigne la bonne réponse.</p>}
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
      {tooMany && !revealed && <p className="hint" role="status">{q.pick} réponses au plus. Retires-en une pour changer.</p>}
      {revealed && (
        <section className="takeaway tile">
          <h2>À retenir</h2>
          <p>{q.takeaway}</p>
          <h2>Variante</h2>
          <p>{q.twist!.replaceAll(' ?', '\u00a0?')}</p>
          <div className="links">
          {q.topics?.slice(0, 2).map((t) => <FaqSheet key={t.id} {...t} />)}
          <a href={q.doc} target="_blank" rel="noreferrer">Lire la documentation AWS</a>
          <Report id={q.id} />
          </div>
        </section>
      )}
    </article>
  )
}

/** Surligne dans l'énoncé les passages exacts donnés. */
function highlight(stem: string, clues: string[]) {
  const spans = clues.map((c) => [stem.indexOf(c), c] as const).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0])
  const out = []
  let from = 0
  for (const [at, clue] of spans) {
    if (at < from) continue
    out.push(stem.slice(from, at), <mark key={at}>{clue}</mark>)
    from = at + clue.length
  }
  return [...out, stem.slice(from)]
}

/** FAQ du service, par-dessus la correction : on ne quitte pas la session. */
function FaqSheet({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="link" onClick={() => setOpen(true)}>FAQ : {name}</button>
      {open && <FaqDialog id={id} name={name} close={() => setOpen(false)} />}
    </>
  )
}

function FaqDialog({ id, name, close }: { id: string; name: string; close: () => void }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (!box.current?.open) box.current?.showModal() }, [])
  return (
    <dialog ref={box} className="sheet" aria-label={`FAQ : ${name}`} onClose={close}>
      <h2>{name}</h2>
      {error ? <><p role="alert">{error}</p><button className="secondary" onClick={reload}>Réessayer</button></>
        : data ? <FaqList faq={data.faq} /> : <p className="hint">Chargement…</p>}
      <button className="primary" onClick={() => box.current?.close()}>Revenir à la correction</button>
    </dialog>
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
