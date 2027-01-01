import { useEffect, useRef, useState } from 'react'
import { api, type Case, type Question, type TopicDetail } from './api'
import { bySubject, sheet } from './certs'
import { useLoad } from './hooks'
import { Check } from './Check'
import { Icon } from './Icon'
import { FaqList } from './Faq'
import { Sheet } from './Sheet'
import { t } from './lang'

const LETTERS = 'ABCDEFGHI'

/** Vrai quand une touche a déjà un sens là où est le curseur, ou qu'une feuille est ouverte. */
export const shortcutBlocked = (e: KeyboardEvent) =>
  e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || !!document.querySelector('dialog[open]')
  || (e.target instanceof Element && !!e.target.closest(e.key === 'Enter' ? 'button, a, summary, textarea' : 'textarea, input:not([type=radio], [type=checkbox])'))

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
  // Au clavier : une lettre ou un chiffre choisit la réponse de même rang.
  const press = useRef<(key: string) => void>(() => {})
  press.current = (key) => {
    const at = /^[1-9]$/.test(key) ? Number(key) - 1 : key.length === 1 ? key.toLowerCase().charCodeAt(0) - 97 : -1
    const option = q.options[at]
    if (option) toggle(option.id)
  }
  useEffect(() => {
    if (revealed) return
    const down = (e: KeyboardEvent) => { if (!shortcutBlocked(e)) press.current(e.key) }
    addEventListener('keydown', down)
    return () => removeEventListener('keydown', down)
  }, [revealed])
  return (
    <article className="question">
      {q.case && <CaseStudy key={q.case.id} {...q.case} />}
      <p className="stem" lang="en">{highlight(q.stem, clues)}</p>
      {clues.length > 0 && <p className="hint"><mark>{t('Surligné', 'Highlighted')}</mark>{t(' : ce qui désigne la bonne réponse.', ': what points to the right answer.')}</p>}
      <fieldset disabled={revealed}>
        {!revealed && <legend>{several ? t(`Choisis ${q.pick} réponses`, `Choose ${q.pick} answers`) : t('Choisis une réponse', 'Choose one answer')}<span className="keys">{t(`Au clavier : ${LETTERS[0]} à ${LETTERS[q.options.length - 1]}, puis Entrée`, `Keyboard: ${LETTERS[0]} to ${LETTERS[q.options.length - 1]}, then Enter`)}</span></legend>}
        {q.options.map((o, i) => {
          const chosen = selected.includes(o.id)
          const state = !revealed ? '' : o.ok ? 'right' : chosen ? 'wrong' : 'other'
          return (
            <label key={o.id} className={`option ${state}`}>
              <input type={several ? 'checkbox' : 'radio'} name={q.id} checked={chosen} onChange={() => toggle(o.id)} />
              <span className="letter" aria-hidden="true">{state === 'right' ? <Icon name="check" /> : state === 'wrong' ? <Icon name="close" /> : LETTERS[i]}</span>
              <span className="option-body">
                <span lang="en">{o.text}</span>
                {revealed && (
                  <span className="why">
                    <b>{o.ok ? (chosen ? t('Bien vu. ', 'Well spotted. ') : t('Bonne réponse. ', 'Right answer. ')) : chosen ? t('Ton choix, incorrect. ', 'Your choice, incorrect. ') : ''}</b>
                    {o.why}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </fieldset>
      {tooMany && !revealed && <p className="hint" role="status">{t(`${q.pick} réponses au plus. Retires-en une pour changer.`, `${q.pick} answers at most. Remove one to change.`)}</p>}
      {revealed && (
        <section className="takeaway tile">
          <h2>{t('À retenir', 'Remember')}</h2>
          <p>{q.takeaway}</p>
          <h2>{t('Variante', 'Variation')}</h2>
          <p>{q.twist}</p>
          <Check of={q.check} />
          <div className="links">
          {q.topics?.slice(0, 2).map((topic) => <FaqSheet key={topic.id} {...topic} />)}
          <a href={q.doc} target="_blank" rel="noreferrer">{t(`Lire la documentation ${sheet().vendor}`, `Read the ${sheet().vendor} documentation`)}</a>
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

/** Le cas se lit avant l'énoncé, puis se replie. */
function CaseStudy({ name, about, today, needs, doc }: Case) {
  return (
    <details className="faq case tile">
      <summary>
        <span>{bySubject() ? t(`Scénario : ${name}`, `Scenario: ${name}`) : t(`Étude de cas : ${name}`, `Case study: ${name}`)}<span className="hint">{bySubject() ? t('Ce que tu construis, et ses besoins', 'What you are building, and its needs') : t("L'entreprise, ses systèmes, ses besoins", 'The company, its systems, its needs')}</span></span>
        <Icon name="plus" />
      </summary>
      <div lang="en">
        <p>{about}</p>
        <h2>Today</h2>
        <ul>{today.map((x) => <li key={x}>{x}</li>)}</ul>
        <h2>Needs</h2>
        <ul>{needs.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <a href={doc} target="_blank" rel="noreferrer">{t('Lire le texte officiel (PDF)', 'Read the official text (PDF)')}</a>
    </details>
  )
}

/** FAQ du service, par-dessus la correction : on ne quitte pas la session. */
function FaqSheet({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="link" onClick={() => setOpen(true)}>{t(`FAQ : ${name}`, `FAQ: ${name}`)}</button>
      {open && <FaqDialog id={id} name={name} close={() => setOpen(false)} />}
    </>
  )
}

function FaqDialog({ id, name, close }: { id: string; name: string; close: () => void }) {
  const { data, error, reload } = useLoad<TopicDetail>(`topics/${encodeURIComponent(id)}`)
  const box = useRef<HTMLDialogElement>(null)
  return (
    <Sheet box={box} label={t(`FAQ : ${name}`, `FAQ: ${name}`)} onClose={close}>
      <h2>{name}</h2>
      {error ? <><p role="alert">{error}</p><button className="secondary" onClick={reload}>{t('Réessayer', 'Try again')}</button></>
        : data ? <FaqList topic={id} faq={data.faq} known={data.known} filter={false} /> : <p className="hint">{t('Chargement…', 'Loading…')}</p>}
      <button className="primary" onClick={() => box.current?.close()}>{t('Revenir à la correction', 'Back to the explanation')}</button>
    </Sheet>
  )
}

function Report({ id }: { id: string }) {
  const [state, setState] = useState<'closed' | 'open' | 'sent'>('closed')
  const [error, setError] = useState<string | null>(null)
  if (state === 'sent') return <p role="status">{t("Merci, c'est signalé.", 'Thank you, it has been reported.')}</p>
  if (state === 'closed') return <button className="link" onClick={() => setState('open')}>{t('Signaler une erreur', 'Report a mistake')}</button>
  return (
    <form onSubmit={(e) => {
      e.preventDefault()
      const message = String(new FormData(e.currentTarget).get('message'))
      api('reports', 'POST', { question_id: id, message }).then(() => setState('sent'), (err: Error) => setError(err.message))
    }}>
      <label className="field">{t("Qu'est-ce qui ne va pas ?", 'What is wrong?')}
        <textarea name="message" rows={3} maxLength={2000} required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="secondary">{t('Signaler', 'Report')}</button>
    </form>
  )
}
