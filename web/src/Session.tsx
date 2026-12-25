import { useEffect, useRef, useState } from 'react'
import { DOMAINS, flushAnswers, pendingCount, recordAnswer, savedSession, saveSession, type Question } from './api'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { NextUp } from './Next'
import { QuestionCard } from './QuestionCard'
import { Retry } from './Retry'
import { Sky } from './Sky'
import { nextInList } from './Topics'

export const isRight = (q: Question, selected: string[]) => {
  const right = q.options.filter((o) => o.ok).map((o) => o.id)
  return right.length === selected.length && right.every((id) => selected.includes(id))
}

export type Scope = {
  query: string
  /** Page où revenir ensuite. */
  back: string
  kind?: 'single' | 'level' | 'practice' | 'resume'
}

/** Adresses : session, session/{domaine}/{retour}, session/sujet/{id}, session/parcours/{id}, session/question/{id}/{sujet}, session/revision, session/refaire/{ids}/{retour}, session/niveau, session/reprise. */
export function scopeOf(arg?: string, id?: string, rest: string[] = []): Scope {
  const param = encodeURIComponent(id ?? '')
  if (arg === 'sujet') return { query: `?topic=${param}`, back: `sujets/${id}` }
  if (arg === 'parcours') return { query: `?topic=${param}`, back: 'parcours' }
  if (arg === 'revision') return { query: '?due=true', back: '' }
  if (arg === 'question') return { query: `?question=${param}`, back: ['sujets', ...rest].join('/'), kind: 'single' }
  if (arg === 'refaire') return { query: `?ids=${param}`, back: rest.join('/'), kind: 'practice' }
  if (arg === 'niveau') return { query: '?level=true', back: '', kind: 'level' }
  if (arg === 'reprise') return { query: '', back: '', kind: 'resume' }
  return arg ? { query: `?domain=${Number(arg)}`, back: [id, ...rest].filter(Boolean).join('/') } : { query: '', back: '' }
}

const backLabel = (back: string) =>
  back.startsWith('parcours') ? 'Revenir au parcours' : back.startsWith('sujets') ? 'Revenir au sujet' : back.startsWith('domaines') ? 'Revenir aux domaines'
    : back.startsWith('examen') ? "Revenir au résultat de l'examen" : "Revenir à l'accueil"

type Props = { scope: Scope; user: string; go: (to: string) => void }

export function Session(props: Props) {
  const [round, setRound] = useState(0)
  const [saved] = useState(() => (props.scope.kind === 'resume' ? savedSession(props.user) : null))
  if (saved && round === 0) {
    return <Round {...props} scope={{ query: saved.query, back: saved.back }} questions={saved.questions} start={saved.answers} again={() => setRound(1)} />
  }
  const scope = saved ? { query: saved.query, back: saved.back } : props.scope
  return <Loader key={round} {...props} scope={scope} again={() => setRound(round + 1)} />
}

function Loader(props: Props & { again: () => void }) {
  const { data, error, reload } = useLoad<{ questions: Question[] }>(`session${props.scope.query}`)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true"><p className="lead">Préparation des questions…</p></main>
  if (!data.questions.length) return <main className="page"><h1>Rien à revoir</h1><p className="lead">Tes questions sont à jour.</p><NextUp go={props.go} again={props.again} /></main>
  return <Round {...props} questions={data.questions} start={[]} />
}

function Round({ scope, user, go, again, questions, start }: Props & { again: () => void; questions: Question[]; start: string[][] }) {
  // `answers` : réponses validées. La question affichée est corrigée si elle en fait partie.
  const [answers, setAnswers] = useState(start)
  const [index, setIndex] = useState(start.length)
  const [selected, setSelected] = useState<string[]>([])
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scrollTo(0, 0)
    top.current?.focus({ preventScroll: true })
  }, [index])

  const { kind } = scope
  const leave = () => go(scope.back)
  const last = index + 1 === questions.length
  const revealed = index < answers.length
  const q = questions[index]
  if (!q) return <Done questions={questions} answers={answers} scope={scope} again={again} go={go} />

  function check() {
    if (revealed) return
    const all = [...answers, selected]
    setAnswers(all)
    navigator.vibrate?.(isRight(q!, selected) ? 20 : [30, 60, 30])
    if (kind === 'practice') return
    void recordAnswer(q!.id, selected, scope.query && scope.query !== '?due=true' ? 'domain' : 'daily')
    if (!kind) saveSession(all.length < questions.length ? { user, query: scope.query, back: scope.back, questions, answers: all } : null)
  }
  function next() {
    setSelected([])
    setIndex(index + 1)
  }
  const ok = revealed && isRight(q, answers[index]!)
  const following = kind === 'single' ? nextInList(q.id) : undefined
  return (
    <main className="page focus-page">
      <div className="player-top" ref={top} tabIndex={-1} aria-label={`Question ${index + 1} sur ${questions.length}`}>
        <button className="close" onClick={leave} aria-label={kind === 'single' ? 'Revenir à la liste' : 'Quitter la session'}>
          <Icon name="close" />
        </button>
        <div className="dots" aria-hidden="true">
          {questions.map((item, i) => (
            <i key={item.id} className={answers[i] ? (isRight(item, answers[i]) ? 'right' : 'wrong') : i === index ? 'now' : ''} />
          ))}
        </div>
        {questions.length > 1 && <span className="position" aria-hidden="true">{index + 1} sur {questions.length}</span>}
      </div>
      <p className="chip">{DOMAINS[q.domain]!.name}</p>
      <QuestionCard key={q.id} question={q} selected={answers[index] ?? selected} onSelect={setSelected} revealed={revealed} />
      <div className="dock">
        {revealed && (
          <p role="status">{ok ? 'Exact.' : kind === 'practice' ? 'Pas cette fois. Relis la correction.' : 'Pas cette fois. La question reviendra bientôt.'}</p>
        )}
        {!revealed ? <button className="primary" disabled={selected.length !== q.pick} onClick={check}>Valider</button>
          : kind !== 'single' ? <button className="primary" onClick={next}>{last ? 'Voir le bilan' : 'Question suivante'}<Icon name="arrow" /></button>
          : following ? <button className="primary" onClick={() => location.replace(`#/session/question/${following}/${scope.back.split('/')[1]}`)}>Question suivante<Icon name="arrow" /></button>
          : <button className="primary" onClick={leave}>Revenir à la liste<Icon name="arrow" /></button>}
      </div>
    </main>
  )
}

/** Questions dépliables, avec leur correction complète. */
export function Corrections({ items }: { items: { q: Question; label: string; selected: string[]; ok: boolean; note: string }[] }) {
  const [shown, setShown] = useState<string | null>(null)
  return (
    <ul className="rows">
      {items.map(({ q, label, selected, ok, note }) => (
        <li key={q.id}>
          <button className="row row-line" aria-expanded={shown === q.id} onClick={() => setShown(shown === q.id ? null : q.id)}>
            <strong>{label}</strong>
            <span className={ok ? 'good' : 'bad'}>{note}</span>
          </button>
          {shown === q.id && <QuestionCard question={q} selected={selected} onSelect={() => {}} revealed />}
        </li>
      ))}
    </ul>
  )
}

function Done({ questions, answers, scope, again, go }: {
  questions: Question[]; answers: string[][]; scope: Scope; again: () => void; go: (to: string) => void
}) {
  const [waiting, setWaiting] = useState(0)
  useEffect(() => {
    void flushAnswers().then(() => setWaiting(pendingCount()))
  }, [])
  const results = questions.map((q, i) => ({ q, selected: answers[i] ?? [], ok: isRight(q, answers[i] ?? []) }))
  const missed = results.filter((r) => !r.ok)
  const score = results.length - missed.length
  const title = score === questions.length ? 'Grand soleil' : score >= 0.8 * questions.length ? 'Belles éclaircies' : score >= 0.5 * questions.length ? 'Ça se dégage' : 'Le vent va tourner'
  const domains = Object.keys(DOMAINS).map(Number).map((d) => {
    const own = results.filter((r) => r.q.domain === d)
    return { d, right: own.filter((r) => r.ok).length, total: own.length }
  })
  const weak = domains.filter((x) => x.right < x.total).sort((a, b) => a.right - b.right)[0]
  const level = scope.kind === 'level'
  // Activité du parcours : la suite est proposée d'elle-même.
  const guided = !scope.kind && (scope.back === '' || scope.back === 'parcours')
  return (
    <main className="page">
      <div className="hero">
        <Sky clear={(100 * score) / questions.length} />
        <h1>{level ? 'Ton point de départ' : title}</h1>
        <p><b className="figure">{score}</b> sur {questions.length}</p>
      </div>
      <p className="lead">{level
        ? 'Deux questions par domaine donnent une première idée, pas une note. La suite s\'adapte à tes réponses.'
        : missed.length === 0 ? 'Aucune erreur, bravo.'
        : scope.kind === 'practice' ? 'Cet entraînement ne modifie pas tes révisions.'
        : `${plural(missed.length, 'question ratée reviendra', 'questions ratées reviendront')} à partir de demain.`}</p>
      {waiting > 0 && <p className="error" role="status">Certaines réponses ne sont pas encore enregistrées. Elles partiront dès le retour du réseau.</p>}
      {level && (
        <ul className="rows">
          {domains.map((x) => <li key={x.d} className="row row-line"><strong>{DOMAINS[x.d]!.name}</strong><span>{x.right} sur {x.total}</span></li>)}
        </ul>
      )}
      {missed.length > 0 && (
        <section>
          <h2>À retenir</h2>
          <ul className="tile list keep">{missed.map((r) => <li key={r.q.id}>{r.q.takeaway}</li>)}</ul>
          <h2>Tes erreurs</h2>
          <Corrections items={missed.map((r) => ({ ...r, label: r.q.topic!, note: 'Revoir' }))} />
        </section>
      )}
      {guided && <NextUp go={go} again={again} />}
      {level && weak
        ? <button className="primary" onClick={() => go(`session/${weak.d}`)}>Commencer par : {DOMAINS[weak.d]!.short}<Icon name="arrow" /></button>
        : missed.length > 0 && <button className={guided ? 'link' : 'primary'} onClick={() => go(`session/refaire/${missed.map((r) => r.q.id).join(',')}/${scope.back}`)}>Refaire {missed.length > 1 ? `mes ${missed.length} erreurs` : 'mon erreur'}{!guided && <Icon name="arrow" />}</button>}
      {!guided && <button className={missed.length ? 'secondary' : 'primary'} onClick={() => go(scope.back)}>{backLabel(scope.back)}</button>}
      {!level && !guided && scope.kind !== 'practice' && <button className="link" onClick={again}>{questions.length < 10 ? 'Recommencer' : 'Faire dix questions de plus'}</button>}
    </main>
  )
}
