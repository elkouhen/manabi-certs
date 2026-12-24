import { useCallback, useEffect, useRef, useState } from 'react'
import { api, DOMAINS, type Exam, type ExamSummary } from './api'
import { plural, useLoad } from './hooks'
import { Icon } from './Icon'
import { QuestionCard } from './QuestionCard'
import { Retry } from './Retry'
import { Corrections, isRight } from './Session'
import { Sky } from './Sky'

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

export function ExamHome({ go }: { go: (to: string) => void }) {
  const { data, error, reload } = useLoad<ExamSummary[]>('exams')
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [short, setShort] = useState(false)
  const ready = useRef<HTMLDialogElement>(null)
  if (error) return <Retry message={error} retry={reload} />
  const open = data?.find((e) => !e.submitted_at)
  const past = data?.filter((e) => e.submitted_at) ?? []

  function start() {
    setBusy(true)
    setProblem(null)
    api<Exam>(`exams?short=${short}`, 'POST').then((e) => go(`examen/${e.id}`), (e: Error) => { setProblem(e.message); setBusy(false) })
  }
  return (
    <main className="page" aria-busy={!data}>
      <h1>Examen blanc</h1>
      <p className="lead">Mêmes proportions qu'à l'examen SAP-C03. Les corrections arrivent à la fin.</p>
      {data && (open
        ? <>
            <button className="tile session" onClick={() => go(`examen/${open.id}`)}>
              <span className="tile-title">Reprendre<br />l'examen</span>
              <span className="session-foot"><span>{open.total} questions<br />{minutes(open)}</span><span className="round"><Icon name="arrow" /></span></span>
            </button>
            <p className="hint">{plural(open.answered, 'réponse')} sur {open.total}. Le temps continue de s'écouler.</p>
          </>
        : <>
            {[false, true].map((s) => (
              <button key={String(s)} className={`tile session ${s ? 'compact' : ''}`} onClick={() => { setShort(s); setProblem(null); ready.current?.showModal() }}>
                <span className="tile-title">{s ? 'Format court' : <>Examen<br />complet</>}</span>
                <span className="session-foot"><span>{s ? '25 questions' : '75 questions'}<br />{s ? '1 heure' : '3 heures'}</span><span className="round"><Icon name="arrow" /></span></span>
              </button>
            ))}
            <dialog ref={ready} className="sheet" aria-label="Avant de commencer">
              <h2>{short ? '25 questions en 1 heure' : '75 questions en 3 heures'}</h2>
              <ul className="plain">
                <li>Le chronomètre ne s'arrête pas, même si tu fermes l'app.</li>
                <li>Tu peux marquer une question et y revenir.</li>
                <li>Une question sans réponse compte comme fausse.</li>
              </ul>
              {problem && <p className="error" role="alert">{problem}</p>}
              <button className="primary" disabled={busy} onClick={start}>Lancer le chronomètre</button>
              <button className="link" onClick={() => ready.current?.close()}>Pas maintenant</button>
            </dialog>
          </>)}
      {past.length > 0 && (
        <section>
          <h2>Tes résultats</h2>
          <ul className="rows">
            {past.map((e) => (
              <li key={e.id}>
                <button className="row row-line" onClick={() => go(`examen/${e.id}`)}>
                  <strong>{dateFormat.format(new Date(e.started_at))}{e.total < 75 && ', court'}</strong>
                  <span className={e.passed ? 'good' : 'bad'}>{e.score}, {e.passed ? 'réussi' : 'sous le seuil'}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}

const minutes = (e: ExamSummary) => ((Date.parse(e.deadline) - Date.parse(e.started_at)) / 60_000 > 90 ? '3 heures' : '1 heure')

export function ExamView({ id, go }: { id: string; go: (to: string) => void }) {
  const { data, error, reload } = useLoad<Exam>(`exams/${id}`)
  const [done, setDone] = useState<Exam | null>(null)
  if (error) return <Retry message={error} retry={reload} />
  if (!data) return <main className="page" aria-busy="true"><p className="lead">Chargement de l'examen…</p></main>
  const finished = done ?? (data.submitted_at ? data : null)
  return finished ? <Result exam={finished} go={go} /> : <Runner exam={data} go={go} onDone={setDone} />
}

function Runner({ exam, go, onDone }: { exam: Exam; go: (to: string) => void; onDone: (e: Exam) => void }) {
  const [answers, setAnswers] = useState(exam.answers)
  const [flagged, setFlagged] = useState(exam.flagged)
  const [index, setIndex] = useState(() => {
    const first = exam.questions.findIndex((q) => !exam.answers[q.id])
    return first < 0 ? 0 : first
  })
  const [end] = useState(() => Date.now() + exam.seconds_left * 1000)
  const [left, setLeft] = useState(exam.seconds_left)
  const [saved, setSaved] = useState(true)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const grid = useRef<HTMLDialogElement>(null)
  const latest = useRef({ answers, flagged })
  const dirty = useRef(false)
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  // Les sauvegardes partent l'une après l'autre : une ancienne n'écrase jamais une récente.
  const save = useCallback(() => {
    queue.current = queue.current.then(async () => {
      if (!dirty.current) return
      dirty.current = false
      try {
        await api(`exams/${exam.id}`, 'PUT', latest.current)
        if (!dirty.current) setSaved(true)
      } catch {
        dirty.current = true
      }
    })
    return queue.current
  }, [exam.id])

  function change(a: Exam['answers'], f: string[]) {
    latest.current = { answers: a, flagged: f }
    dirty.current = true
    setSaved(false)
    setAnswers(a)
    setFlagged(f)
  }
  useEffect(() => {
    if (saved) return
    const once = setTimeout(save, 600)
    const again = setInterval(save, 5000)
    return () => { clearTimeout(once); clearInterval(again) }
  }, [answers, flagged, saved, save])
  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') void save() }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [save])

  const submit = useCallback(async (timeUp: boolean) => {
    setBusy(true)
    setProblem(null)
    await save()
    if (dirty.current && !timeUp) {
      setProblem("Tes dernières réponses ne sont pas enregistrées. Vérifie ton réseau, puis réessaie.")
      return setBusy(false)
    }
    api<Exam>(`exams/${exam.id}/submit`, 'POST').then(
      (e) => { scrollTo(0, 0); onDone(e) },
      (e: Error) => { setProblem(e.message); setBusy(false) },
    )
  }, [exam.id, onDone, save])

  const over = left <= 0
  useEffect(() => {
    if (over) return
    const tick = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 1000)
    return () => clearInterval(tick)
  }, [end, over])
  useEffect(() => {
    if (over) void submit(true)
  }, [over, submit])
  useEffect(() => { scrollTo(0, 0) }, [index])

  if (over) return (
    <main className="page center">
      <h1>Temps écoulé</h1>
      <p role="status">{problem ?? 'Correction de ton examen…'}</p>
      {problem && <button className="primary" disabled={busy} onClick={() => submit(true)}>Voir le résultat</button>}
    </main>
  )
  const q = exam.questions[index]!
  const count = Object.keys(answers).length
  const isFlagged = flagged.includes(q.id)
  const clock = `${Math.floor(left / 3600)}:${String(Math.floor(left / 60) % 60).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`
  return (
    <main className="page focus-page">
      <div className="player-top">
        <button className="close" onClick={() => { void save(); go('examen') }} aria-label="Quitter, le temps continue">
          <Icon name="close" />
        </button>
        <button className="counter" onClick={() => grid.current?.showModal()}>Question {index + 1} sur {exam.questions.length}</button>
        <span className={`clock ${left < 600 ? 'bad' : ''}`} role="timer">{clock}</span>
      </div>
      <button className="flag" aria-pressed={isFlagged}
        onClick={() => change(answers, isFlagged ? flagged.filter((f) => f !== q.id) : [...flagged, q.id])}>
        <Icon name="flag" />{isFlagged ? 'Marquée à revoir, retirer' : 'Marquer à revoir'}
      </button>
      <QuestionCard question={q} selected={answers[q.id] ?? []} revealed={false} onSelect={(ids) => {
        const { [q.id]: _, ...rest } = answers
        change(ids.length ? { ...rest, [q.id]: ids } : rest, flagged)
      }} />
      <div className="dock dock-pair">
        <button className="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Précédente</button>
        {index + 1 < exam.questions.length
          ? <button className="primary" onClick={() => setIndex(index + 1)}>Suivante</button>
          : <button className="primary" onClick={() => grid.current?.showModal()}>Terminer</button>}
      </div>
      <dialog ref={grid} className="sheet" aria-label={confirm ? "Rendre l'examen" : 'Toutes les questions'} onClose={() => setConfirm(false)}>
        {confirm ? <>
          <h2>Rendre l'examen ?</h2>
          <ul className="plain">
            <li>{count === exam.questions.length ? 'Toutes les questions ont une réponse.' : `${plural(exam.questions.length - count, 'question sans réponse, comptée fausse', 'questions sans réponse, comptées fausses')}.`}</li>
            {flagged.length > 0 && <li>{plural(flagged.length, 'question marquée', 'questions marquées')} à revoir.</li>}
            <li>Il te reste {left >= 3600 && `${Math.floor(left / 3600)} h `}{Math.floor(left / 60) % 60} min. Tu ne pourras plus changer tes réponses.</li>
          </ul>
          {problem && <p className="error" role="alert">{problem}</p>}
          <button className="primary" onClick={() => setConfirm(false)}>Revoir mes réponses</button>
          <button className="secondary" disabled={busy} onClick={() => submit(false)}>Rendre l'examen</button>
        </> : <>
        <h2>{plural(count, 'réponse')} sur {exam.questions.length}</h2>
        <p className="hint">{saved ? 'Tout est enregistré.' : 'Enregistrement en cours…'}{flagged.length > 0 && ` À revoir : ${flagged.length}.`}</p>
        <div className="grid">
          {exam.questions.map((item, i) => (
            <button key={item.id} aria-current={i === index ? 'step' : undefined}
              className={`${answers[item.id] ? 'filled' : ''} ${flagged.includes(item.id) ? 'marked' : ''}`}
              aria-label={`Question ${i + 1}${answers[item.id] ? ', répondue' : ''}${flagged.includes(item.id) ? ', à revoir' : ''}`}
              onClick={() => { setIndex(i); grid.current?.close() }}>{i + 1}</button>
          ))}
        </div>
        <button className="primary" onClick={() => grid.current?.close()}>Continuer l'examen</button>
        <button className="link" onClick={() => setConfirm(true)}>Rendre l'examen</button>
        </>}
      </dialog>
    </main>
  )
}

function Result({ exam, go }: { exam: Exam; go: (to: string) => void }) {
  const [onlyMissed, setOnlyMissed] = useState(true)
  const all = exam.questions.map((q, i) => {
    const selected = exam.answers[q.id] ?? []
    const ok = isRight(q, selected)
    return { q, selected, ok, label: `${i + 1}. ${q.topic}`, note: ok ? 'Juste' : selected.length ? 'Faux' : 'Vide' }
  })
  const missed = all.filter((item) => !item.ok)
  // Domaine où il reste le plus de points à gagner.
  const weak = [...(exam.by_domain ?? [])].sort((a, b) => b.total - b.correct - (a.total - a.correct))[0]
  return (
    <main className="page">
      <div className="hero">
        <Sky clear={((exam.score ?? 100) - 100) / 9} />
        <h1>{exam.passed ? 'Au-dessus du seuil' : 'Pas encore au seuil'}</h1>
        <p><b className="figure">{exam.score}</b> sur 1000, pour 750 requis</p>
      </div>
      <p className="hint">C'est une estimation : AWS ne publie pas son barème exact.</p>
      {weak && weak.correct < weak.total && (
        <section>
          <h2>Et maintenant ?</h2>
          <p className="lead">{DOMAINS[weak.domain]!.name} : {weak.total - weak.correct} erreurs sur {missed.length}. C'est là que tu as le plus à gagner.</p>
          <button className="primary" onClick={() => go(`session/${weak.domain}/examen/${exam.id}`)}>Travailler ce domaine<Icon name="arrow" /></button>
          <button className="secondary" onClick={() => go(`session/refaire/${missed.slice(0, 10).map((m) => m.q.id).join(',')}/examen/${exam.id}`)}>Refaire {missed.length > 10 ? '10 erreurs' : plural(missed.length, 'erreur')}</button>
        </section>
      )}
      <section>
        <h2>Par domaine</h2>
        <ul className="stack">
          {exam.by_domain?.map((d) => (
            <li key={d.domain} className="tile domain">
              <strong>{DOMAINS[d.domain]!.name}</strong>
              <span className="meter" aria-hidden="true"><i style={{ width: `${(100 * d.correct) / d.total}%` }} /></span>
              <span>{d.correct} sur {d.total}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Corrections</h2>
        <label className="switch">
          <input type="checkbox" checked={onlyMissed} onChange={(e) => setOnlyMissed(e.target.checked)} />
          Seulement les erreurs et les questions sans réponse
        </label>
        <Corrections items={onlyMissed ? missed : all} />
      </section>
      <button className="primary" onClick={() => go('')}>Revenir à l'accueil</button>
    </main>
  )
}
