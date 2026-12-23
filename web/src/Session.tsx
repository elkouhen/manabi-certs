import { useEffect, useRef, useState } from 'react'
import { DOMAINS, flushAnswers, pendingCount, recordAnswer, type Question } from './api'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { QuestionCard } from './QuestionCard'
import { Retry } from './Retry'
import { Sky } from './Sky'

export const isRight = (q: Question, selected: string[]) => {
  const right = q.options.filter((o) => o.ok).map((o) => o.id)
  return right.length === selected.length && right.every((id) => selected.includes(id))
}

export function Session(props: { domain: number | null; go: (to: string) => void }) {
  const [round, setRound] = useState(0)
  return <Round key={round} {...props} again={() => setRound(round + 1)} />
}

function Round({ domain, go, again }: { domain: number | null; go: (to: string) => void; again: () => void }) {
  const { data, error, reload } = useLoad<{ questions: Question[] }>(domain ? `session?domain=${domain}` : 'session')
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string[]>([])
  const [revealed, setRevealed] = useState(false)
  const [results, setResults] = useState<boolean[]>([])
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scrollTo(0, 0)
    top.current?.focus({ preventScroll: true })
  }, [index])

  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true"><p className="lead">Préparation des questions…</p></main>

  const q = data.questions[index]
  if (!q) return <Done questions={data.questions} results={results} again={again} go={go} />

  function check() {
    if (revealed) return
    const ok = isRight(q!, selected)
    setRevealed(true)
    setResults([...results, ok])
    navigator.vibrate?.(ok ? 20 : [30, 60, 30])
    void recordAnswer(q!.id, selected, domain ? 'domain' : 'daily')
  }
  function next() {
    setSelected([])
    setRevealed(false)
    setIndex(index + 1)
  }
  const ok = results[index]
  return (
    <main className="page focus-page">
      <div className="player-top" ref={top} tabIndex={-1} aria-label={`Question ${index + 1} sur ${data.questions.length}`}>
        <button className="close" onClick={() => go('')} aria-label="Quitter la session">
          <Icon name="close" />
        </button>
        <div className="dots" aria-hidden="true">
          {data.questions.map((item, i) => (
            <i key={item.id} className={i === index && !revealed ? 'now' : results[i] === undefined ? '' : results[i] ? 'right' : 'wrong'} />
          ))}
        </div>
      </div>
      <p className="chip">{DOMAINS[q.domain]!.name}</p>
      <QuestionCard question={q} selected={selected} onSelect={setSelected} revealed={revealed} />
      <div className={`dock ${revealed ? (ok ? 'right' : 'wrong') : ''}`}>
        {revealed && (
          <p role="status">{ok ? 'Exact.' : 'Pas cette fois. La question reviendra demain.'}</p>
        )}
        {revealed
          ? <button className="primary" onClick={next}>{index + 1 < data.questions.length ? 'Question suivante' : 'Voir le bilan'}<Icon name="arrow" /></button>
          : <button className="primary" disabled={selected.length !== q.pick} onClick={check}>Valider</button>}
      </div>
    </main>
  )
}

function Done({ questions, results, again, go }: {
  questions: Question[]; results: boolean[]; again: () => void; go: (to: string) => void
}) {
  const [waiting, setWaiting] = useState(0)
  useEffect(() => {
    void flushAnswers().then(() => setWaiting(pendingCount()))
  }, [])
  const score = results.filter(Boolean).length
  const missed = questions.filter((_, i) => results[i] === false)
  const title = score === questions.length ? 'Grand soleil' : score >= 8 ? 'Belles éclaircies' : score >= 5 ? 'Ça se dégage' : 'Le vent va tourner'
  return (
    <main className="page">
      <div className="hero">
        <Sky clear={(100 * score) / questions.length} />
        <h1>{title}</h1>
        <p><b className="figure">{score}</b> sur {questions.length}</p>
      </div>
      <p className="lead">{score ? plural(score, 'bonne réponse', 'bonnes réponses') : 'Aucune bonne réponse'} sur {questions.length}.
        {missed.length > 0 && ' Les questions ratées reviendront dès demain.'}</p>
      {waiting > 0 && <p className="error" role="status">Certaines réponses ne sont pas encore enregistrées. Elles partiront dès le retour du réseau.</p>}
      {missed.length > 0 && (
        <section>
          <h2>À revoir</h2>
          <ul className="review-list">
            {missed.map((q) => <li key={q.id} className="tile"><strong>{q.topic}</strong><p>{q.takeaway}</p></li>)}
          </ul>
        </section>
      )}
      <button className="primary" onClick={() => go('')}>Revenir à l'accueil</button>
      <button className="link" onClick={again}>Faire dix questions de plus</button>
    </main>
  )
}
