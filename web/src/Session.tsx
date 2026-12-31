import { useEffect, useRef, useState } from 'react'
import { flushAnswers, pendingCount, recordAnswer, savedSession, saveSession, type Question, type Today } from './api'
import { bySubject, domain, sheet } from './certs'
import { DomainName } from './Domain'
import { DayTile } from './Day'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { replace } from './nav'
import { NextUp, UpToDate } from './Next'
import { QuestionCard, shortcutBlocked } from './QuestionCard'
import { Retry } from './Retry'
import { nextInList } from './Topics'
import { lang, t } from './lang'
import { Head } from './ui'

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

/** Adresses : session, session/{domaine}/{retour}, session/sujet/{id}, session/parcours/{id}, session/question/{id}/{sujet}, session/revision, session/marques, session/refaire/{ids}/{retour}, session/niveau, session/reprise. */
export function scopeOf(arg?: string, id?: string, rest: string[] = []): Scope {
  const param = encodeURIComponent(id ?? '')
  if (arg === 'sujet') return { query: `?topic=${param}`, back: `sujets/${id}` }
  if (arg === 'parcours') return { query: `?topic=${param}`, back: 'parcours' }
  if (arg === 'revision') return { query: '?due=true', back: '' }
  if (arg === 'marques') return { query: '?marked=true', back: 'sujets' }
  if (arg === 'question') return { query: `?question=${param}`, back: ['sujets', ...rest].join('/'), kind: 'single' }
  if (arg === 'refaire') return { query: `?ids=${param}`, back: rest.join('/'), kind: 'practice' }
  if (arg === 'niveau') return { query: '?level=true', back: '', kind: 'level' }
  if (arg === 'reprise') return { query: '', back: '', kind: 'resume' }
  return arg ? { query: `?domain=${Number(arg)}`, back: [id, ...rest].filter(Boolean).join('/') } : { query: '', back: '' }
}

const backLabel = (back: string) =>
  back.startsWith('parcours') ? t('Revenir au parcours', 'Back to the path') : back === 'sujets' ? (bySubject() ? t('Revenir aux sujets', 'Back to the topics') : t('Revenir aux services', 'Back to the services')) : back.startsWith('sujets') ? t('Revenir au sujet', 'Back to the topic') : back.startsWith('domaines') ? t('Revenir aux domaines', 'Back to the domains')
    : back.startsWith('examen') ? t("Revenir au résultat de l'examen", 'Back to the exam result') : t("Revenir à l'accueil", 'Back to home')

type Props = { scope: Scope; user: string; go: (to: string) => void }

export function Session(props: Props) {
  const [round, setRound] = useState(0)
  const [saved] = useState(() => (props.scope.kind === 'resume' ? savedSession(props.user) : null))
  // Commencée dans l'autre langue : les mêmes questions sont redemandées, les réponses sont gardées.
  if (saved && round === 0 && (saved.lang ?? 'fr') !== lang) {
    const query = `?ids=${saved.questions.map((q) => q.id).join(',')}`
    return <Loader {...props} load={query} scope={{ query: saved.query, back: saved.back }} start={saved.answers} again={() => setRound(1)} />
  }
  if (saved && round === 0) {
    return <Round {...props} scope={{ query: saved.query, back: saved.back }} questions={saved.questions} start={saved.answers} again={() => setRound(1)} />
  }
  const scope = saved ? { query: saved.query, back: saved.back } : props.scope
  return <Loader key={round} {...props} scope={scope} again={() => setRound(round + 1)} />
}

function Loader({ load, start = [], ...props }: Props & { again: () => void; load?: string; start?: string[][] }) {
  const { data, error, reload } = useLoad<{ questions: Question[] }>(`session${load ?? props.scope.query}`)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true"><p className="lead">{t('Préparation des questions…', 'Preparing the questions…')}</p></main>
  if (!data.questions.length) return <UpToDate note={t('Tes questions sont à jour.', 'Your questions are up to date.')} go={props.go} again={props.again} />
  return <Round {...props} questions={data.questions} start={start} />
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

  // Entrée valide, puis passe à la suite.
  const enter = useRef(() => {})
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.key === 'Enter' && !shortcutBlocked(e)) enter.current() }
    addEventListener('keydown', down)
    return () => removeEventListener('keydown', down)
  }, [])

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
  // Bonnes réponses de suite, dite à partir de trois.
  const run = revealed ? index - questions.findLastIndex((x, i) => i <= index && !isRight(x, answers[i]!)) : 0
  const following = kind === 'single' ? nextInList(q.id) : undefined
  const forward = () => (kind !== 'single' ? next() : following ? replace(`session/question/${following}/${scope.back.split('/')[1]}`, 'forward') : leave())
  enter.current = () => { if (revealed) forward(); else if (selected.length === q.pick) check() }
  return (
    <main className="page player">
      <div className="player-top" ref={top} tabIndex={-1} aria-label={`Question ${index + 1} ${t('sur', 'of')} ${questions.length}`}>
        <button className="close" onClick={leave} aria-label={kind === 'single' ? t('Revenir à la liste', 'Back to the list') : t('Quitter la session', 'Leave the session')}>
          <Icon name="close" />
        </button>
        <div className="dots" aria-hidden="true">
          {questions.map((item, i) => (
            <i key={item.id} className={answers[i] ? (isRight(item, answers[i]) ? 'right' : 'wrong') : i === index ? 'now' : ''} />
          ))}
        </div>
        {questions.length > 1 && <span className="position" aria-hidden="true">{index + 1} {t('sur', 'of')} {questions.length}</span>}
      </div>
      <p className="soft">{domain(q.domain).name}</p>
      <QuestionCard key={q.id} question={q} selected={answers[index] ?? selected} onSelect={setSelected} revealed={revealed} />
      <div className="dock">
        {revealed && (
          <p role="status" className={`verdict ${ok ? 'good' : 'bad'}`}><Icon name={ok ? 'check' : 'close'} />{ok ? t('Exact.', 'Correct.') + (run > 2 ? t(` ${run} d'affilée.`, ` ${run} in a row.`) : '') : kind === 'practice' ? t('Pas cette fois. Relis la correction.', 'Not this time. Read the explanation again.') : t('Pas cette fois. La question reviendra bientôt.', 'Not this time. The question will come back soon.')}</p>
        )}
        {!revealed ? <button className="primary" disabled={selected.length !== q.pick} onClick={check}>{t('Valider', 'Check')}</button>
          : <button className="primary" onClick={forward}>{kind === 'single' && !following ? t('Revenir à la liste', 'Back to the list') : kind !== 'single' && last ? t('Voir le bilan', 'See the summary') : t('Question suivante', 'Next question')}<Icon name="arrow" /></button>}
      </div>
    </main>
  )
}

/** Questions dépliables, avec leur correction complète. */
export function Corrections({ items }: { items: { q: Question; label: string; selected: string[]; ok: boolean; note: string }[] }) {
  const [shown, setShown] = useState<string | null>(null)
  return (
    <ul className="tile list">
      {items.map(({ q, label, selected, ok, note }) => (
        <li key={q.id}>
          <button className="row-line" aria-expanded={shown === q.id} onClick={() => setShown(shown === q.id ? null : q.id)}>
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
  const { data: today } = useLoad<Today>('today')
  const [waiting, setWaiting] = useState(0)
  useEffect(() => {
    void flushAnswers().then(() => setWaiting(pendingCount()))
  }, [])
  const results = questions.map((q, i) => ({ q, selected: answers[i] ?? [], ok: isRight(q, answers[i] ?? []) }))
  const missed = results.filter((r) => !r.ok)
  const score = results.length - missed.length
  const title = score === questions.length ? t('Sans faute', 'Flawless') : score >= 0.8 * questions.length ? t('Très solide', 'Very solid') : score >= 0.5 * questions.length ? t('Ça prend forme', 'Taking shape') : t('À reprendre calmement', 'Worth another go')
  const domains = sheet().domains.map((_, i) => i + 1).map((d) => {
    const own = results.filter((r) => r.q.domain === d)
    return { d, right: own.filter((r) => r.ok).length, total: own.length }
  })
  const weak = domains.filter((x) => x.right < x.total).sort((a, b) => a.right - b.right)[0]
  const level = scope.kind === 'level'
  // Activité du parcours : la suite est proposée d'elle-même.
  const guided = !scope.kind && (scope.back === '' || scope.back === 'parcours')
  return (
    <main className="page">
      <Head from={0} value={(100 * score) / questions.length} title={level ? t('Ton point de départ', 'Your starting point') : title}>
        <p><b className="figure">{score}</b> {t('sur', 'of')} {questions.length}</p>
      </Head>
      <p className="lead">{level
        ? t("Deux questions par domaine donnent une première idée, pas une note. La suite s'adapte à tes réponses.", 'Two questions per domain give a first idea, not a grade. What comes next adapts to your answers.')
        : missed.length === 0 ? t('Aucune erreur, bravo.', 'No mistakes, well done.')
        : scope.kind === 'practice' ? t('Cet entraînement ne modifie pas tes révisions.', 'This practice does not change your reviews.')
        : t(`${plural(missed.length, 'question ratée reviendra', 'questions ratées reviendront')} à partir de demain.`, `${plural(missed.length, 'missed question')} will come back from tomorrow.`)}</p>
      {waiting > 0 && <p className="error" role="status">{t('Certaines réponses ne sont pas encore enregistrées. Elles partiront dès le retour du réseau.', 'Some answers are not saved yet. They will be sent as soon as the network is back.')}</p>}
      {today && scope.kind !== 'practice' && <DayTile today={today} done={questions.length} />}
      {level && (
        <ul className="tile list">
          {domains.map((x) => <li key={x.d} className="row-line"><DomainName n={x.d} /><span>{x.right} {t('sur', 'of')} {x.total}</span></li>)}
        </ul>
      )}
      {missed.length > 0 && (
        <section>
          <h2>{t('À retenir', 'Remember')}</h2>
          <ul className="tile list keep">{missed.map((r) => <li key={r.q.id}>{r.q.takeaway}</li>)}</ul>
          <h2>{t('Tes erreurs', 'Your mistakes')}</h2>
          <Corrections items={missed.map((r) => ({ ...r, label: r.q.topic!, note: t('Revoir', 'Review') }))} />
        </section>
      )}
      {guided && <NextUp plan={today} go={go} again={again} />}
      {level && weak
        ? <button className="primary" onClick={() => go(`session/${weak.d}`)}>{t('Commencer par :', 'Start with:')} {domain(weak.d).short}<Icon name="arrow" /></button>
        : missed.length > 0 && <button className={guided ? 'link' : 'primary'} onClick={() => go(`session/refaire/${missed.map((r) => r.q.id).join(',')}/${scope.back}`)}>{missed.length > 1 ? t(`Refaire mes ${missed.length} erreurs`, `Redo my ${missed.length} mistakes`) : t('Refaire mon erreur', 'Redo my mistake')}{!guided && <Icon name="arrow" />}</button>}
      {!guided && <button className={missed.length ? 'secondary' : 'primary'} onClick={() => go(scope.back)}>{backLabel(scope.back)}</button>}
      {!level && !guided && scope.kind !== 'practice' && <button className="link" onClick={again}>{questions.length < 10 ? t('Recommencer', 'Start again') : t('Faire dix questions de plus', 'Do ten more questions')}</button>}
    </main>
  )
}
